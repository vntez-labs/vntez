import { getServerSession } from "@workspace/auth/server";
export async function getVerifiedIamSession() {
  const session = await getServerSession();
  return session.user ? { user: session.user, accessToken: session.accessToken } : null;
}
