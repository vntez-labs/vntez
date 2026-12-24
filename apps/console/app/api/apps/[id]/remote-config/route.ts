import { toPublicConfig } from "@workspace/ui/lib/public-config";
import { NextResponse } from "next/server";
import { verifyAppAccess } from "@/lib/admin-guard";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getFullAppWorkspace } from "@/features/apps/server/storage-service";
import { logAudit } from "@/features/audit-logs/server/audit-log";

interface RouteParams {
  params: Promise<{ id: string }>;
}

type Environment = "development" | "staging" | "production";
const ENVIRONMENTS = new Set<Environment>(["development", "staging", "production"]);
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, PUT, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

function parseEnvironment(value: string | null): Environment | null {
  const environment = value || "production";
  return ENVIRONMENTS.has(environment as Environment) ? environment as Environment : null;
}

function isMissingVersionTable(error: { code?: string } | null) {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}

export async function GET(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const access = await verifyAppAccess(id);
  if (!access.authorized) return json({ error: access.error }, access.status);
  const environment = parseEnvironment(new URL(request.url).searchParams.get("environment"));
  if (!environment) return json({ error: "Unsupported Remote Config environment" }, 400);
  const app = await getFullAppWorkspace(id);
  if (!app) return json({ error: "Application not found" }, 404);

  const { data: history, error } = await getSupabaseAdminClient()
    .from("app_remote_config_versions")
    .select("id, environment, is_enabled, created_at")
    .eq("app_id", id)
    .eq("environment", environment)
    .order("id", { ascending: false })
    .limit(20);
  if (error && !isMissingVersionTable(error)) return json({ error: "Could not load Remote Config versions" }, 503);

  const current = history?.[0];
  const legacyConfig = app.remoteConfig || {};
  const isLegacyProduction = !current && environment === "production";
  const config = current
    ? await loadVersionConfig(id, environment, current.id)
    : isLegacyProduction ? legacyConfig : {};

  return json({
    app_id: id,
    name: app.name,
    environment,
    enabled: current?.is_enabled ?? (isLegacyProduction && legacyConfig.enabled !== false),
    version: current?.id ?? 0,
    remote_config: toPublicConfig(config),
    history: history || [],
    versioning_available: !isMissingVersionTable(error),
    updated_at: current?.created_at ?? app.updatedAt,
  });
}

async function loadVersionConfig(appId: string, environment: Environment, version: number) {
  const { data } = await getSupabaseAdminClient()
    .from("app_remote_config_versions")
    .select("config")
    .eq("app_id", appId)
    .eq("environment", environment)
    .eq("id", version)
    .maybeSingle();
  return (data?.config as Record<string, unknown> | undefined) || {};
}

async function requireAppAccess(appId: string) {
  const auth = await verifyAppAccess(appId);
  if (!auth.authorized) return json({ error: auth.error }, auth.status);
  const app = await getFullAppWorkspace(appId);
  return app ? { auth, app } : json({ error: "Application not found" }, 404);
}

async function readBody(request: Request) {
  return await request.json().catch(() => null) as {
    environment?: unknown;
    config?: unknown;
    enabled?: unknown;
    version?: unknown;
  } | null;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const access = await requireAppAccess(id);
  if (access instanceof Response) return access;
  const body = await readBody(request);
  const environment = typeof body?.environment === "string" ? parseEnvironment(body.environment) : null;
  if (!environment) return json({ error: "Choose a valid Remote Config environment" }, 400);
  if (!body?.config || typeof body.config !== "object" || Array.isArray(body.config)) {
    return json({ error: "Config must be a JSON object" }, 400);
  }
  if (JSON.stringify(body.config).length > 64_000) return json({ error: "Config must be smaller than 64 KB" }, 413);

  const { data, error } = await getSupabaseAdminClient()
    .from("app_remote_config_versions")
    .insert({
      app_id: id,
      environment,
      config: body.config,
      is_enabled: body.enabled === true,
      actor_id: access.auth.user.sub,
    })
    .select("id, environment, is_enabled, created_at")
    .single();
  if (error) return json({ error: isMissingVersionTable(error) ? "Apply the Remote Config environment migration before publishing." : "Could not publish Remote Config version" }, 503);

  await logAudit({
    actorId: access.auth.user.sub,
    appId: id,
    action: "app.remote_config.published",
    targetType: "app_remote_config_versions",
    targetId: String(data.id),
    changes: { environment, enabled: data.is_enabled, keys: Object.keys(body.config as object) },
  });
  return json({ version: data, remote_config: toPublicConfig(body.config) }, 201);
}

export async function POST(request: Request, { params }: RouteParams) {
  const { id } = await params;
  const access = await requireAppAccess(id);
  if (access instanceof Response) return access;
  const body = await readBody(request);
  const environment = typeof body?.environment === "string" ? parseEnvironment(body.environment) : null;
  const version = Number(body?.version);
  if (!environment || !Number.isSafeInteger(version) || version < 1) {
    return json({ error: "Choose a valid environment and version" }, 400);
  }

  const supabase = getSupabaseAdminClient();
  const { data: previous, error: readError } = await supabase
    .from("app_remote_config_versions")
    .select("config, is_enabled")
    .eq("app_id", id)
    .eq("environment", environment)
    .eq("id", version)
    .maybeSingle();
  if (readError) return json({ error: isMissingVersionTable(readError) ? "Apply the Remote Config environment migration before restoring a version." : "Could not load this version" }, 503);
  if (!previous) return json({ error: "Remote Config version not found" }, 404);

  const { data, error } = await supabase
    .from("app_remote_config_versions")
    .insert({ app_id: id, environment, config: previous.config, is_enabled: previous.is_enabled, actor_id: access.auth.user.sub })
    .select("id, environment, is_enabled, created_at")
    .single();
  if (error) return json({ error: "Could not restore Remote Config version" }, 503);
  await logAudit({
    actorId: access.auth.user.sub,
    appId: id,
    action: "app.remote_config.restored",
    targetType: "app_remote_config_versions",
    targetId: String(data.id),
    changes: { environment, restoredFrom: version, enabled: data.is_enabled },
  });
  return json({ version: data }, 201);
}
