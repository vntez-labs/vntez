import "server-only";
import { getUserInfo, OAuthError, type ServerOAuthConfig } from "@vntez/sdk/server";
import type { VntezUser } from "./types";

export function iamConfig() {
  const issuer = new URL(process.env.VNTEZ_IAM_URL || process.env.NEXT_PUBLIC_VNTEZ_IAM_URL || "https://vntez-iam.vercel.app");
  if (issuer.protocol !== "https:" && !(process.env.NODE_ENV !== "production" && issuer.hostname === "localhost")) {
    throw new Error("IAM issuer must use HTTPS");
  }
  const clientId = process.env.VNTEZ_CLIENT_ID || process.env.NEXT_PUBLIC_VNTEZ_CLIENT_ID || "vntez";
  const clientType = process.env.VNTEZ_CLIENT_TYPE || "confidential";
  if (clientType !== "confidential") throw new Error("Web and Console require confidential OAuth clients");
  const secret = process.env.VNTEZ_CLIENT_SECRET;
  if (!secret) throw new Error("Confidential client secret is required");
  const oauth: ServerOAuthConfig = { clientType, clientId, iamUrl: issuer.href, clientSecret: secret };
  return { issuer, clientId, oauth };
}
export async function verifyIamToken(token: string): Promise<VntezUser | null> {
  const { issuer, clientId } = iamConfig();
  try {
    const user = await getUserInfo({ clientId, iamUrl: issuer.href }, token);
    return { ...user, email: user.email ?? "", name: user.name ?? "", avatar: user.avatar ?? undefined };
  } catch (error) {
    if (error instanceof OAuthError && (error.status === 401 || error.status === 403)) return null;
    throw error;
  }
}
