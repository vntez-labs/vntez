import "server-only";
import { timingSafeEqual } from "node:crypto";
import { createPkce, createAuthorizationUrl, createLogoutUrl, exchangeCode } from "@vntez/sdk/server";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAMES, DEFAULT_COOKIE_OPTIONS, PKCE_COOKIE_MAX_AGE } from "./cookies";
import { seal, unseal } from "./session-crypto";
import { iamConfig, verifyIamToken } from "./iam";
import { clearServerSession } from "./server";
import { isSameOriginMutation } from "./csrf";

type Transaction = { state: string; verifier: string; redirectUri: string; target: string; expiresAt: number };
const privateHeaders = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" };
function localTarget(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/";
}
export async function beginLogin(request: NextRequest) {
  try {
    const { issuer, clientId } = iamConfig();
    const { state, verifier, challenge } = await createPkce();
    const redirectUri = new URL("/auth/callback", request.url).href;
    const transaction: Transaction = { state, verifier, redirectUri,
      target: localTarget(request.nextUrl.searchParams.get("redirect")), expiresAt: Date.now() + PKCE_COOKIE_MAX_AGE * 1000 };
    const rawUrl = createAuthorizationUrl({ clientId, iamUrl: issuer.href }, {
      redirectUri, state, codeChallenge: challenge,
    });
    const authUrl = new URL(rawUrl);
    const prompt = request.nextUrl.searchParams.get("prompt");
    if (prompt === "login" || prompt === "select_account" || prompt === "consent") {
      authUrl.searchParams.set("prompt", prompt);
    }
    const response = NextResponse.redirect(authUrl.href);
    response.cookies.set(COOKIE_NAMES.TRANSACTION, seal(transaction, "oauth-transaction"), {
      ...DEFAULT_COOKIE_OPTIONS, maxAge: PKCE_COOKIE_MAX_AGE,
    });
    for (const [key, value] of Object.entries(privateHeaders)) response.headers.set(key, value);
    return response;
  } catch { return NextResponse.json({ error: "Login configuration unavailable" }, { status: 503, headers: privateHeaders }); }
}
export async function completeLogin(request: NextRequest) {
  const store = await cookies();
  const encoded = store.get(COOKIE_NAMES.TRANSACTION)?.value;
  store.set(COOKIE_NAMES.TRANSACTION, "", { ...DEFAULT_COOKIE_OPTIONS, maxAge: 0 });
  try {
    const tx = encoded ? unseal<Transaction>(encoded, "oauth-transaction") : null;
    const state = request.nextUrl.searchParams.get("state");
    const code = request.nextUrl.searchParams.get("code");
    if (!tx || !state || !code || tx.expiresAt <= Date.now() ||
      tx.redirectUri !== new URL("/auth/callback", request.url).href ||
      Buffer.byteLength(state) !== Buffer.byteLength(tx.state) || !timingSafeEqual(Buffer.from(state), Buffer.from(tx.state))) {
      throw new Error("Invalid OAuth transaction");
    }
    if (request.nextUrl.searchParams.has("error")) throw new Error("OAuth authorization denied");
    const { oauth } = iamConfig();
    const startedAt = Date.now();
    const data = await exchangeCode(oauth, { code, redirectUri: tx.redirectUri, codeVerifier: tx.verifier });
    let expiresAt = startedAt + Math.min(data.expires_in, 86400) * 1000;
    // A JWT exp can only shorten the issuer-reported lifetime; it never verifies identity.
    const parts = data.access_token.split(".");
    if (parts.length === 3) {
      const claims = JSON.parse(Buffer.from(parts[1]!, "base64url").toString());
      if (typeof claims.exp !== "number" || !Number.isFinite(claims.exp)) throw new Error("Missing token expiration");
      expiresAt = Math.min(expiresAt, claims.exp * 1000);
    }
    if (expiresAt <= Date.now() + 1000 || !await verifyIamToken(data.access_token)) throw new Error("Invalid session");
    const value = seal({ token: data.access_token, expiresAt }, "browser-session");
    if (value.length > 3800) throw new Error("Credential exceeds cookie capacity");
    await clearServerSession();
    store.set(COOKIE_NAMES.BROWSER_SESSION, value, { ...DEFAULT_COOKIE_OPTIONS,
      expires: new Date(expiresAt), maxAge: Math.floor((expiresAt - Date.now()) / 1000) });
    return NextResponse.redirect(new URL(localTarget(tx.target), request.url), { headers: privateHeaders });
  } catch {
    return NextResponse.json({ error: "Login failed. Start a new sign-in." }, { status: 401, headers: privateHeaders });
  }
}
export async function logoutSession(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  await clearServerSession();
  let logoutUrl: string | null = null;
  try {
    const { issuer, clientId } = iamConfig();
    const postLogoutRedirectUri = new URL("/login", request.url).href;
    logoutUrl = createLogoutUrl(
      { clientId, iamUrl: issuer.href },
      { endpoint: "/oauth/logout", redirectUri: postLogoutRedirectUri },
    );
  } catch {
    logoutUrl = null;
  }
  return NextResponse.json({ success: true, logoutUrl }, { headers: privateHeaders });
}
