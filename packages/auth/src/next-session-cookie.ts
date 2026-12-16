import { cookies } from "next/headers";

/** Persist a refresh cookie emitted by the SDK from a Route Handler context. */
export async function persistSdkSessionCookie(header?: string) {
  if (!header) return;
  const [pair, ...attributes] = header.split(";").map((part) => part.trim());
  if (!pair) return;
  const separator = pair.indexOf("=");
  if (separator < 1) return;

  const options: {
    path?: string;
    domain?: string;
    maxAge?: number;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "lax" | "strict" | "none";
  } = {};
  for (const attribute of attributes) {
    const [rawKey, rawValue] = attribute.split("=", 2);
    const key = rawKey?.toLowerCase();
    if (key === "path" && rawValue) options.path = rawValue;
    if (key === "domain" && rawValue) options.domain = rawValue;
    if (key === "max-age" && rawValue && Number.isFinite(Number(rawValue))) options.maxAge = Number(rawValue);
    if (key === "httponly") options.httpOnly = true;
    if (key === "secure") options.secure = true;
    if (key === "samesite" && rawValue) {
      const sameSite = rawValue.toLowerCase();
      if (sameSite === "lax" || sameSite === "strict" || sameSite === "none") options.sameSite = sameSite;
    }
  }

  try {
    (await cookies()).set(pair.slice(0, separator), decodeURIComponent(pair.slice(separator + 1)), options);
  } catch {
    // Server Components have a read-only cookie store; the SDK's /me route writes the cookie there.
  }
}
