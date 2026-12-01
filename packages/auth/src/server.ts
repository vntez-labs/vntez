import "server-only";
import { cookies } from "next/headers";
import { COOKIE_NAMES, DEFAULT_COOKIE_OPTIONS } from "./cookies";
import { unseal } from "./session-crypto";
import { verifyIamToken } from "./iam";
import type { VntezUser } from "./types";

export interface BrowserSession { token: string; expiresAt: number }
export async function getServerSession() {
  const empty = { user: null, accessToken: null, refreshToken: null };
  try {
    const store = await cookies();
    const encoded = store.get(COOKIE_NAMES.BROWSER_SESSION)?.value;
    if (!encoded) return empty;
    const session = unseal<BrowserSession>(encoded, "browser-session");
    if (!session || typeof session.token !== "string" || !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now()) return empty;
    const user = await verifyIamToken(session.token);
    if (!user || session.expiresAt <= Date.now()) return empty;
    return { user, accessToken: session.token, refreshToken: null };
  } catch { return empty; }
}

// Compatibility helpers: profiles are verified on every read; never slide credential lifetime.
export async function refreshServerSessionCookie(_user?: VntezUser): Promise<void> {}
export async function updateServerSessionUser(_user: VntezUser): Promise<void> {}
export async function clearServerSession(): Promise<void> {
  const store = await cookies();
  for (const name of Object.values(COOKIE_NAMES)) {
    store.set(name, "", { ...DEFAULT_COOKIE_OPTIONS, maxAge: 0, expires: new Date(0) });
    // Clean up legacy shared-domain cookies, if previously configured.
    if (process.env.COOKIE_DOMAIN) store.set(name, "", {
      ...DEFAULT_COOKIE_OPTIONS, domain: process.env.COOKIE_DOMAIN, maxAge: 0, expires: new Date(0),
    });
  }
}
