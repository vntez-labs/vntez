import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...vntez]/route";
import { verifyAppAccess } from "@/lib/admin-guard";
import { ANALYTICS_ENDPOINT } from "@/lib/analytics";
import { getFullAppWorkspace } from "@/features/apps/server/storage-service";

type RouteContext = { params: Promise<{ id: string }> };

async function authorize(request: Request, appId: string) {
  const access = await verifyAppAccess(appId);
  if (!access.authorized) {
    return { response: NextResponse.json({ error: access.error }, { status: access.status }) };
  }
  const session = await auth.requireAuth(request);
  if (!session.authorized) {
    return { response: NextResponse.json({ error: session.error }, { status: session.status }) };
  }
  return { token: session.accessToken, cookie: session.setCookieHeader };
}

function json(body: unknown, status: number, cookie?: string) {
  const response = NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
  if (cookie) response.headers.append("Set-Cookie", cookie);
  return response;
}

async function forward(response: Response, cookie?: string) {
  const body = await response.json().catch(() => null) as { error?: string | { message?: string } } | null;
  const message = typeof body?.error === "string" ? body.error : body?.error?.message;
  return json({ error: message || "Analytics service returned an invalid response" }, response.status, cookie);
}

async function findAppId(id: string) {
  const app = await getFullAppWorkspace(id);
  return app ? id : null;
}

export async function getAppAnalytics(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const access = await authorize(request, id);
  if ("response" in access) return access.response;
  const appId = await findAppId(id);
  if (!appId) return json({ error: "Application not found" }, 404, access.cookie);

  const days = new URL(request.url).searchParams.get("days") ?? "30";
  if (!["7", "30", "90"].includes(days)) return json({ error: "days must be 7, 30, or 90" }, 400, access.cookie);
  try {
    const response = await fetch(
      `${ANALYTICS_ENDPOINT}/v1/admin/apps/${encodeURIComponent(appId)}/analytics?days=${days}`,
      { headers: { Authorization: `Bearer ${access.token}` }, cache: "no-store" },
    );
    return response.ok ? json(await response.json(), response.status, access.cookie) : forward(response, access.cookie);
  } catch {
    return json({ error: "Analytics service is unavailable" }, 502, access.cookie);
  }
}

export async function updateAppAnalytics(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const access = await authorize(request, id);
  if ("response" in access) return access.response;
  const appId = await findAppId(id);
  if (!appId) return json({ error: "Application not found" }, 404, access.cookie);

  const input = await request.json().catch(() => null) as { action?: unknown; timezone?: unknown } | null;
  if (input?.action === "create_project") {
    const app = await getFullAppWorkspace(appId);
    if (!app) return json({ error: "Application not found" }, 404, access.cookie);
    try {
      const response = await fetch(`${ANALYTICS_ENDPOINT}/v1/admin/apps/${encodeURIComponent(appId)}/analytics`, {
        method: "POST",
        headers: { Authorization: `Bearer ${access.token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ name: app.name, timezone: typeof input.timezone === "string" ? input.timezone : "Asia/Ho_Chi_Minh" }),
        cache: "no-store",
      });
      return response.ok ? json(await response.json(), response.status, access.cookie) : forward(response, access.cookie);
    } catch {
      return json({ error: "Analytics service is unavailable" }, 502, access.cookie);
    }
  }

  if (input?.action === "create_key") {
    try {
      const response = await fetch(`${ANALYTICS_ENDPOINT}/v1/admin/apps/${encodeURIComponent(appId)}/analytics/keys`, {
        method: "POST",
        headers: { Authorization: `Bearer ${access.token}` },
        cache: "no-store",
      });
      return response.ok ? json(await response.json(), response.status, access.cookie) : forward(response, access.cookie);
    } catch {
      return json({ error: "Analytics service is unavailable" }, 502, access.cookie);
    }
  }

  return json({ error: "Unsupported analytics action" }, 400, access.cookie);
}

export async function deleteAppAnalyticsProject(appId: string, accessToken: string) {
  try {
    const response = await fetch(
      `${ANALYTICS_ENDPOINT}/v1/admin/apps/${encodeURIComponent(appId)}/analytics`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      },
    );
    const body = await response.json().catch(() => null) as {
      error?: string | { message?: string };
    } | null;
    const message = typeof body?.error === "string" ? body.error : body?.error?.message;
    return response.ok
      ? { ok: true as const }
      : { ok: false as const, status: response.status, error: message || "Analytics cleanup failed" };
  } catch {
    return { ok: false as const, status: 502, error: "Analytics service is unavailable" };
  }
}
