import { toPublicApp } from "@workspace/ui/lib/public-app";
import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyConsoleSession } from "@/lib/admin-guard";
import { getStoredApps } from "@/features/storage/server/storage-content";
import {
  fetchAppMetadataMap,
  saveFullAppWorkspace,
} from "@/features/apps/server/storage-service";
import { generateAppClientId, generateAppSecret, getAppSecretPrefix, hashAppSecret } from "@/features/apps/server/repository";
import { logAudit } from "@/features/audit-logs/server/audit-log";
import { DatabaseConflictError } from "@/features/database/model/errors";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { AppItem } from "@workspace/ui/lib/content-types";

const createAppSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Application name is required"),
  description: z.string().optional().default(""),
  category: z.string().optional(),
  platforms: z.array(z.string()).optional(),
  color: z.string().optional(),
  ctaLink: z.string().optional(),
  homepage_url: z.string().nullable().optional(),
  url: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  illustrationKey: z.enum(["storage", "security", "offline", "supply-chain", "telemetry", "ecosystem", "iam", "sdk"]).optional(),
  status: z.enum(["active", "draft"]).optional(),
  clientType: z.enum(["public", "confidential"]).optional(),
  redirectUris: z.array(z.string()).optional(),
  isInternal: z.boolean().optional(),
  releaseDate: z.string().optional(),
  contactEmail: z.union([z.string().trim().email(), z.literal("")]).nullable().optional(),
});

export async function GET() {
  const auth = await verifyConsoleSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const [storedApps, metaMap, clientsResult] = await Promise.all([
    getStoredApps(true),
    fetchAppMetadataMap().catch(() => ({} as Awaited<ReturnType<typeof fetchAppMetadataMap>>)),
    getSupabaseAdminClient().from("apps")
      .select("id, client_type, redirect_uris, is_internal, owner_id, contact_email, created_at, updated_at"),
  ]);
  if (clientsResult.error) {
    return NextResponse.json({ error: "Could not load application ownership." }, { status: 503 });
  }
  const clients = new Map((clientsResult.data || []).map((item) => [item.id, item]));

  const enriched = storedApps.map((a) => {
    const meta = metaMap[a.id];
    const client = clients.get(a.id);
    return {
      ...toPublicApp(a, {
      clientId: a.id,
        redirectUris: client?.redirect_uris || meta?.redirectUris || a.redirectUris || [],
        isInternal: client?.is_internal ?? meta?.isInternal ?? a.isInternal ?? true,
      }),
      clientType: client?.client_type || a.clientType || null,
      ownerId: client?.owner_id || null,
      contactEmail: client?.contact_email || null,
      createdAt: client?.created_at || null,
      updatedAt: client?.updated_at || a.updatedAt,
    };
  }).filter((app) => auth.isAdmin || app.ownerId === auth.user.sub);

  return NextResponse.json({ success: true, apps: enriched });
}

export async function POST(req: Request) {
  const authCheck = await verifyConsoleSession();
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const rawBody = await req.json();
    const parsed = createAppSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const body = parsed.data;
    const { name, category, description, platforms, color, ctaLink, avatarUrl, illustrationKey, status } = body;

    const id = body.id || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const { data: existing, error: lookupError } = await getSupabaseAdminClient()
      .from("apps").select("id").eq("id", id).maybeSingle();
    if (lookupError) throw lookupError;
    if (existing) return NextResponse.json({ error: "Application identifier already exists" }, { status: 409 });
    const clientId = generateAppClientId(id);
    const clientType = body.clientType || "public";
    const clientSecret = clientType === "confidential" ? generateAppSecret() : null;

    const homepageUrl = body.homepage_url !== undefined ? body.homepage_url : body.url;
    const resolvedUrl = homepageUrl !== undefined
      ? (homepageUrl ? String(homepageUrl).trim() : null)
      : (ctaLink && String(ctaLink).startsWith("http") ? String(ctaLink).trim() : null);

    const newApp: AppItem = {
      id,
      name: name.trim(),
      description: description.trim(),
      url: resolvedUrl,
      category: category?.trim() || "",
      releaseDate: body.releaseDate || new Date().toLocaleDateString("vi-VN", { month: "2-digit", year: "numeric" }),
      platforms: platforms && platforms.length > 0 ? platforms : ["Web"],
      color: color || "#E5484D",
      ctaLink: resolvedUrl || ctaLink || `/docs/${id}`,
      avatarUrl: avatarUrl || null,
      illustrationKey: illustrationKey || "ecosystem",
      status: status || "active",
      clientId,
      clientType,
      secretPrefix: clientSecret ? getAppSecretPrefix(clientSecret) : null,
      ownerId: authCheck.user.sub,
      contactEmail: body.contactEmail?.trim().toLowerCase() || null,
      redirectUris: body.redirectUris && body.redirectUris.length > 0
        ? body.redirectUris
        : [`https://${id}.vntez.net/api/auth/callback`, "http://localhost:3000/api/auth/callback"],
      isInternal: body.isInternal !== undefined ? Boolean(body.isInternal) : true,
      updatedAt: new Date().toISOString(),
    };

    const saved = await saveFullAppWorkspace(newApp, authCheck.user.sub);
    if (!saved) throw new Error("Lưu vào cơ sở dữ liệu thất bại");

    if (clientSecret) {
      const { error } = await getSupabaseAdminClient()
        .from("apps").update({
          app_secret: hashAppSecret(clientSecret),
          secret_prefix: newApp.secretPrefix,
        })
        .eq("id", id);
      if (error) throw error;
    }
    await logAudit({ actorId: authCheck.user.sub, appId: id, action: "app.created", targetType: "app", targetId: id });
    if (clientSecret) {
      await logAudit({
        actorId: authCheck.user.sub,
        appId: id,
        action: "app.secret_created",
        targetType: "app_secret",
        targetId: id,
        changes: { secret_prefix: newApp.secretPrefix },
      });
    }

    return NextResponse.json({
      success: true,
      app: newApp,
      ...(clientSecret ? { clientSecret, secretPrefix: newApp.secretPrefix } : {}),
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Lỗi tạo app";
    return NextResponse.json({ error: msg }, { status: err instanceof DatabaseConflictError ? 409 : 500 });
  }
}
