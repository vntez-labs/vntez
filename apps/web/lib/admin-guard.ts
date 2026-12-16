import { getSupabaseAdminClient } from "@/lib/supabase";
import { getVerifiedIamSession } from "@/lib/iam-session";
import { isGlobalAdmin } from "@vntez/sdk";
import type { VntezUser } from "@workspace/auth/types";

type AdminSessionResult =
  | { authorized: true; user: VntezUser }
  | { authorized: false; status: number; error: string };

export async function verifyAdminSession(): Promise<AdminSessionResult> {
  try {
    const session = await getVerifiedIamSession();
    if (!session) {
      return {
        authorized: false,
        status: 401,
        error: "Vui lòng đăng nhập qua VNTEZ IAM",
      };
    }

    const { data, error } = await getSupabaseAdminClient()
      .from("iam_user_roles")
      .select("role_id")
      .eq("user_id", session.user.sub)
      .eq("role_id", "admin")
      .is("app_id", null)
      .limit(1);
    if (error) throw error;

    const roles = data.map((row) => row.role_id);
    const user: VntezUser = {
      ...session.user,
      app_id: null,
      roles,
      role: roles[0],
    };
    if (isGlobalAdmin(user)) return { authorized: true, user };
    return {
      authorized: false,
      status: 403,
      error: "Bảng điều khiển chỉ dành riêng cho Quản trị viên",
    };
  } catch (error) {
    console.error("Không thể kiểm tra quyền Root IAM:", error);
    return { authorized: false, status: 503, error: "Không thể kiểm tra quyền quản trị" };
  }
}
