import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-guard";
import { generateAppSecret, getAppSecretPrefix, hashAppSecret } from "@/features/apps/server/repository";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { logAudit } from "@/features/audit-logs/server/audit-log";
import { revokeOAuthRefreshTokens } from "@/lib/oauth-storage";

interface RouteParams { params: Promise<{ id: string }> }

export async function POST(_req: Request, { params }: RouteParams) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  if (!id) return NextResponse.json({ error: "Thiếu ID ứng dụng" }, { status: 400 });

  try {
    const newSecret = generateAppSecret();
    const secretPrefix = getAppSecretPrefix(newSecret);
    const { data, error } = await getSupabaseAdminClient().from("apps")
      .update({ app_secret: hashAppSecret(newSecret), secret_prefix: secretPrefix, client_type: "confidential", updated_at: new Date().toISOString() })
      .eq("id", id).select("id").maybeSingle();
    if (error) throw error;
    if (!data) return NextResponse.json({ error: "Không tìm thấy ứng dụng" }, { status: 404 });

    await revokeOAuthRefreshTokens({ clientId: id });
    await logAudit({
      actorId: auth.user.sub,
      appId: id,
      action: "app.secret_rotated",
      targetType: "app_secret",
      targetId: id,
      changes: { secret_prefix: secretPrefix },
    });

    return NextResponse.json({ success: true, clientSecret: newSecret, secretPrefix });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Secret rotation failed" }, { status: 500 });
  }
}
