import { NextResponse } from "next/server";
import { z } from "zod";
import { getVerifiedIamSession } from "@/lib/iam-session";
import {
  grantOAuthConsent,
  hasOAuthConsent,
  revokeOAuthConsent,
  revokeOAuthRefreshTokens,
} from "@/lib/oauth-storage";
import { logAudit } from "@/features/audit-logs/server/audit-log";

const consentSchema = z.object({ client_id: z.string().min(1), scope: z.string().min(1) });
const revokeSchema = z.object({ client_id: z.string().min(1) });

export async function GET(req: Request) {
  const session = await getVerifiedIamSession().catch(() => null);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const params = new URL(req.url).searchParams;
  const parsed = consentSchema.safeParse({ client_id: params.get("client_id"), scope: params.get("scope") });
  if (!parsed.success) return NextResponse.json({ error: "client_id and scope are required" }, { status: 400 });
  try {
    const consented = await hasOAuthConsent(session.user.sub, parsed.data.client_id, parsed.data.scope);
    return NextResponse.json({ success: true, consented });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to check OAuth consent" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getVerifiedIamSession().catch(() => null);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = consentSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "client_id and scope are required" }, { status: 400 });
  try {
    const { client_id, scope } = parsed.data;
    await grantOAuthConsent(session.user.sub, client_id, scope);
    await logAudit({
      actorId: session.user.sub,
      appId: client_id,
      action: "oauth.consent.granted",
      targetType: "oauth_consent",
      targetId: client_id,
      changes: { scope },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save OAuth consent" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getVerifiedIamSession().catch(() => null);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = revokeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "A clientId is required" }, { status: 400 });

  try {
    const { client_id } = parsed.data;
    await revokeOAuthRefreshTokens({ clientId: client_id, userId: session.user.sub });
    await revokeOAuthConsent(session.user.sub, client_id);
    await logAudit({
      actorId: session.user.sub,
      appId: client_id,
      action: "oauth.consent.revoked",
      targetType: "oauth_consent",
      targetId: client_id,
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to revoke app access" }, { status: 500 });
  }
}
