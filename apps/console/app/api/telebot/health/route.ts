import { NextResponse } from "next/server";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";
import { verifyAdminSession } from "@/lib/admin-guard";

const TELEBOT_API_URL = PUBLIC_CONFIG.urls.telebotApi;

export async function GET() {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const endpoint = `${TELEBOT_API_URL.replace(/\/+$/, "")}/health`;
  const checkedAt = new Date().toISOString();
  const headers = { "Cache-Control": "no-store" };

  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    const payload: unknown = await response.json().catch(() => null);
    const upstreamStatus =
      typeof payload === "object" && payload !== null && "status" in payload
        ? payload.status
        : undefined;

    if (!response.ok) {
      return NextResponse.json(
        {
          status: "failed",
          checkedAt,
          endpoint,
          httpStatus: response.status,
          message: `Worker returned HTTP ${response.status}`,
        },
        { headers },
      );
    }

    return NextResponse.json(
      {
        status: upstreamStatus === "healthy" ? "healthy" : "unknown",
        checkedAt,
        endpoint,
        ...(upstreamStatus !== "healthy" && {
          message: "The worker did not confirm a healthy status.",
        }),
      },
      { headers },
    );
  } catch (error: unknown) {
    return NextResponse.json(
      {
        status: "failed",
        checkedAt,
        endpoint,
        message:
          error instanceof Error ? error.message : "Worker health check failed",
      },
      { headers },
    );
  }
}
