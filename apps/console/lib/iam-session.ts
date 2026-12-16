import { headers } from "next/headers";
import { auth } from "@/app/api/auth/[...vntez]/route";
import { persistSdkSessionCookie } from "@workspace/auth/next-session-cookie";
import type { VntezUser } from "@workspace/auth/types";

export async function getVntezRequest(): Promise<Request> {
  const requestHeaders = await headers();
  const host = requestHeaders.get("x-forwarded-host")?.split(",")[0]?.trim()
    || requestHeaders.get("host")
    || "localhost:3000";
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const protocol = forwardedProtocol || (host.startsWith("localhost") ? "http" : "https");

  return new Request(`${protocol}://${host}/api/auth/me`, {
    headers: { cookie: requestHeaders.get("cookie") || "" },
  });
}

export async function getVerifiedIamSession(request?: Request) {
  const result = await auth.requireAuth(request || await getVntezRequest());
  if (!result.authorized) return null;
  await persistSdkSessionCookie(result.setCookieHeader);

  const user = result.user as unknown as VntezUser;
  return { user: { ...user, sub: user.sub || user.id } };
}
