import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...vntez]/route";
import { verifyAdminSession } from "@/lib/admin-guard";
import { ANALYTICS_ENDPOINT } from "@/lib/analytics";

interface AnalyticsProject {
  id: string;
  app_id: string;
  name: string;
  status: "active" | "disabled";
  timezone: string;
  created_at: string;
}

interface AnalyticsWorkerResponse {
  project?: AnalyticsProject | null;
  keys?: unknown[];
  key?: { key?: string };
}

async function getAccessToken(request: Request) {
  const admin = await verifyAdminSession();
  if (!admin.authorized) return { error: NextResponse.json({ error: admin.error }, { status: admin.status }) };

  const session = await auth.requireAuth(request);
  if (!session.authorized) {
    return { error: NextResponse.json({ error: session.error }, { status: session.status }) };
  }
  return { token: session.accessToken, cookie: session.setCookieHeader };
}

async function requestWorker(token: string, path: string, init: RequestInit = {}) {
  return fetch(`${ANALYTICS_ENDPOINT}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
}

function json(body: unknown, status: number, cookie?: string) {
  const response = NextResponse.json(body, { status });
  if (cookie) response.headers.append("Set-Cookie", cookie);
  return response;
}

async function forwardWorkerResponse(response: Response, cookie?: string) {
  const body = (await response.json().catch(() => null)) as
    | { error?: string | { code?: string; message?: string } }
    | null;
  const workerError = body?.error;
  const error = typeof workerError === "string" ? workerError : workerError?.message;
  const code = typeof workerError === "object" ? workerError?.code : undefined;
  return json({ error: error || "Analytics service returned an invalid response", code }, response.status, cookie);
}

export async function getAnalyticsProject(request: Request) {
  const access = await getAccessToken(request);
  if ("error" in access) return access.error;

  try {
    const response = await requestWorker(access.token, "/v1/projects");
    if (!response.ok) return forwardWorkerResponse(response, access.cookie);
    const body = (await response.json()) as AnalyticsWorkerResponse;
    if (!body.project) {
      return json({ applicationId: process.env.VNTEZ_CLIENT_ID, project: null, keys: [] }, 200, access.cookie);
    }

    const keysResponse = await requestWorker(access.token, `/v1/projects/${encodeURIComponent(body.project.id)}/keys`);
    if (!keysResponse.ok) return forwardWorkerResponse(keysResponse, access.cookie);
    const keysBody = (await keysResponse.json()) as AnalyticsWorkerResponse;
    return json({ applicationId: body.project.app_id, project: body.project, keys: keysBody.keys ?? [] }, 200, access.cookie);
  } catch {
    return json({ error: "Analytics service is unavailable" }, 502, access.cookie);
  }
}

export async function createAnalyticsProject(request: Request) {
  const access = await getAccessToken(request);
  if ("error" in access) return access.error;
  const input = (await request.json().catch(() => null)) as { name?: unknown; timezone?: unknown } | null;
  if (typeof input?.name !== "string" || typeof input.timezone !== "string") {
    return json({ error: "Project name and timezone are required" }, 400, access.cookie);
  }

  try {
    const response = await requestWorker(access.token, "/v1/projects", {
      method: "POST",
      body: JSON.stringify({ name: input.name, timezone: input.timezone }),
    });
    if (!response.ok) return forwardWorkerResponse(response, access.cookie);
    const created = (await response.json()) as AnalyticsWorkerResponse;
    if (!created.project?.id) return json({ error: "Analytics project response was incomplete" }, 502, access.cookie);

    const keyResponse = await requestWorker(
      access.token,
      `/v1/projects/${encodeURIComponent(created.project.id)}/keys`,
      { method: "POST" },
    );
    if (!keyResponse.ok) return forwardWorkerResponse(keyResponse, access.cookie);
    const keyBody = (await keyResponse.json()) as AnalyticsWorkerResponse;
    if (!keyBody.key?.key) return json({ error: "Analytics key response was incomplete" }, 502, access.cookie);
    return json({
      applicationId: created.project.app_id,
      project: created.project,
      key: keyBody.key.key,
    }, 201, access.cookie);
  } catch {
    return json({ error: "Analytics service is unavailable" }, 502, access.cookie);
  }
}

export async function createAnalyticsProjectKey(request: Request) {
  const access = await getAccessToken(request);
  if ("error" in access) return access.error;

  try {
    const projectResponse = await requestWorker(access.token, "/v1/projects");
    if (!projectResponse.ok) return forwardWorkerResponse(projectResponse, access.cookie);
    const { project } = (await projectResponse.json()) as AnalyticsWorkerResponse;
    if (!project?.id) return json({ error: "Create the analytics project first" }, 404, access.cookie);

    const keyResponse = await requestWorker(
      access.token,
      `/v1/projects/${encodeURIComponent(project.id)}/keys`,
      { method: "POST" },
    );
    if (!keyResponse.ok) return forwardWorkerResponse(keyResponse, access.cookie);
    const body = (await keyResponse.json()) as AnalyticsWorkerResponse;
    if (!body.key?.key) return json({ error: "Analytics key response was incomplete" }, 502, access.cookie);
    return json({ applicationId: project.app_id, project, key: body.key.key }, 201, access.cookie);
  } catch {
    return json({ error: "Analytics service is unavailable" }, 502, access.cookie);
  }
}
