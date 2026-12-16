import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getVerifiedIamSession } from "@/lib/iam-session";
import type { VntezUser } from "@workspace/auth/types";

export async function GET() {
  const session = await getVerifiedIamSession().catch(() => undefined);
  if (session === undefined) return NextResponse.json({ error: "IAM không khả dụng" }, { status: 503 });
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const supabase = getSupabaseAdminClient();
    const [authResult, rolesResult] = await Promise.all([
      supabase.auth.admin.getUserById(session.user.sub),
      supabase.from("iam_user_roles")
        .select("role_id")
        .eq("user_id", session.user.sub)
        .is("app_id", null),
    ]);
    if (rolesResult.error) throw rolesResult.error;

    const roleIds = rolesResult.data.map((row) => row.role_id);
    const roles = roleIds.length > 0 ? roleIds : ["viewer"];
    const permissionResult = roles.length
      ? await supabase.from("iam_role_permissions").select("permission").in("role_id", roles)
      : { data: [], error: null };
    if (permissionResult.error) throw permissionResult.error;

    const metadata = authResult.data.user?.user_metadata || {};
    const user: VntezUser = {
      ...session.user,
      name: metadata.full_name || metadata.name || session.user.name,
      avatar: metadata.avatar_url || metadata.picture || session.user.avatar,
      phone: authResult.data.user?.phone || session.user.phone,
      app_id: null,
      role: roles.includes("admin") ? "admin" : roles[0],
      roles,
      permissions: [...new Set(permissionResult.data.map((row) => row.permission))],
    };

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Unable to load Console IAM profile", error);
    return NextResponse.json({ error: "Không thể tải hồ sơ IAM" }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await getVerifiedIamSession(request);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : session.user.name;
    const avatar = typeof body.avatar === "string" ? body.avatar.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    if (!name) return NextResponse.json({ error: "Display name cannot be empty" }, { status: 400 });

    const { error } = await getSupabaseAdminClient().auth.admin.updateUserById(session.user.sub, {
      phone: phone || undefined,
      user_metadata: { full_name: name, name, avatar_url: avatar || null },
    });
    if (error) throw error;

    return NextResponse.json({
      success: true,
      user: { ...session.user, name, avatar: avatar || undefined, phone: phone || undefined },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lỗi khi cập nhật hồ sơ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
