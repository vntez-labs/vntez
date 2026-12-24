import { getSupabaseAdminClient } from "@/lib/supabase";
import { getVerifiedIamSession } from "@/lib/iam-session";
import { isGlobalAdmin } from "@vntez/sdk";
import type { VntezUser } from "@workspace/auth/types";

export type ConsoleSessionResult =
  | { authorized: true; user: VntezUser; isAdmin: boolean }
  | { authorized: false; status: number; error: string };

export async function verifyConsoleSession(): Promise<ConsoleSessionResult> {
  try {
    const session = await getVerifiedIamSession();
    if (!session) {
      return {
        authorized: false,
        status: 401,
        error: "Vui lòng đăng nhập qua IAM",
      };
    }

    const { data: allRoles, error: rolesError } = await getSupabaseAdminClient()
      .from("iam_user_roles")
      .select("role_id")
      .eq("user_id", session.user.sub)
      .is("app_id", null);
    if (rolesError) throw rolesError;

    const roles = [...new Set((allRoles || []).map((row) => row.role_id))];
    const user: VntezUser = { ...session.user, app_id: null, roles, role: roles.includes("admin") ? "admin" : roles[0] };
    const isAdmin = isGlobalAdmin(user);
    if (isAdmin || roles.includes("developer")) return { authorized: true, user, isAdmin };
    return {
      authorized: false,
      status: 403,
      error: "Console access requires the global admin or developer role.",
    };
  } catch (error) {
    console.error("Unable to verify Console IAM role:", error);
    return { authorized: false, status: 503, error: "Unable to verify Console access." };
  }
}

export async function verifyAdminSession(): Promise<ConsoleSessionResult> {
  const access = await verifyConsoleSession();
  if (!access.authorized || access.isAdmin) return access;
  return { authorized: false, status: 403, error: "This Console action requires the global admin role." };
}

export async function verifyAppAccess(appId: string): Promise<ConsoleSessionResult> {
  const access = await verifyConsoleSession();
  if (!access.authorized || access.isAdmin) return access;

  try {
    const { data, error } = await getSupabaseAdminClient()
      .from("apps")
      .select("owner_id")
      .eq("id", appId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return { authorized: false, status: 404, error: "Application not found." };
    if (data.owner_id !== access.user.sub) {
      return { authorized: false, status: 403, error: "You can only manage applications that you own." };
    }
    return access;
  } catch (error) {
    console.error("Unable to verify application ownership:", error);
    return { authorized: false, status: 503, error: "Unable to verify application access." };
  }
}
