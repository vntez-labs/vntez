export type AppClientType = "public" | "confidential"
export type PackageManager = "bun" | "npm" | "pnpm"
export type SnippetTabId = "auth" | "server-auth" | "next" | "verify" | "env"

export const PACKAGE_MANAGERS: { id: PackageManager; label: string; command: string }[] = [
  { id: "bun", label: "bun", command: "bun add @vntez/sdk" },
  { id: "npm", label: "npm", command: "npm install @vntez/sdk" },
  { id: "pnpm", label: "pnpm", command: "pnpm add @vntez/sdk" },
]

export function buildInstallCommand(pm: PackageManager): string {
  return PACKAGE_MANAGERS.find((item) => item.id === pm)?.command ?? "bun add @vntez/sdk"
}

export function generateSessionSecret(): string {
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const bytes = new Uint8Array(24)
    globalThis.crypto.getRandomValues(bytes)
    return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
  }
  throw new Error("Secure random generation is unavailable in this browser")
}

export function buildBrowserAuthSnippet(appId: string, redirectUri?: string): string {
  const safeId = appId.trim() || "my-application"
  const callback = redirectUri?.trim() || "https://your-app.com/callback"
  return `import { initializeApp } from "@vntez/sdk/app";
import { getAuth } from "@vntez/sdk/auth";

const app = initializeApp({
  clientId: ${JSON.stringify(safeId)},
});
const auth = getAuth(app);

// Call from the sign-in button handler.
export function signIn() {
  return auth.signIn({ redirectUri: ${JSON.stringify(callback)} });
}

// Call from the page registered as this redirect URI, after IAM returns.
export function finishSignIn() {
  return auth.handleCallback(${JSON.stringify(callback)});
}`
}

export function buildServerAuthSnippet(clientType: AppClientType): string {
  const secretLine =
    clientType === "confidential"
      ? "  clientSecret: process.env.VNTEZ_CLIENT_SECRET,\n"
      : ""

  return `import "server-only";
import { getAuth, initializeServerApp } from "@vntez/sdk/next";

const app = initializeServerApp({
  clientId: process.env.VNTEZ_CLIENT_ID!,
${secretLine}  iamUrl: process.env.VNTEZ_IAM_URL,
  sessionSecret: process.env.VNTEZ_SESSION_SECRET!,
});

export const auth = getAuth(app);`
}

export function buildNextRouteSnippet(_clientType: AppClientType): string {
  return `import { createAuthHandler } from "@vntez/sdk/next";
import { auth as serverAuth } from "@/lib/vntez-auth";

export const auth = createAuthHandler(serverAuth, {
  basePath: "/api/auth",
  defaultRedirect: "/",
  postLogoutPath: "/login",
});`
}

export function buildVerifySnippet(appId: string): string {
  const safeId = appId.trim() || "my-application"
  return `import { createVntezJwtVerifier } from "@vntez/sdk/verify";

const verifier = createVntezJwtVerifier({
  issuer: "https://vntez-iam.vercel.app",
  audience: ${JSON.stringify(safeId)},
});

export async function verifyBearerToken(token: string) {
  return verifier.verify(token);
}`
}

export function buildEnvSnippet(
  appId: string,
  clientType: AppClientType,
  secret?: string,
  sessionSecret?: string
): string {
  const safeId = appId.trim() || "my-application"
  const secretLine =
    clientType === "confidential"
      ? `VNTEZ_CLIENT_SECRET=${secret || "paste-your-one-time-secret-here"}\n`
      : ""

  return `VNTEZ_CLIENT_ID=${safeId}
${secretLine}VNTEZ_IAM_URL=https://vntez-iam.vercel.app
VNTEZ_SESSION_SECRET=${sessionSecret || "generating..."}`
}

export interface SnippetDescriptor {
  id: SnippetTabId
  label: string
  filename: string
  language: "typescript" | "dotenv"
  badge: string
  source: string
  note?: string
}

export function buildAppSnippets({
  appId,
  clientType,
  redirectUri,
  secret,
  sessionSecret,
}: {
  appId: string
  clientType: AppClientType
  redirectUri?: string
  secret?: string
  sessionSecret?: string
}): SnippetDescriptor[] {
  return [
    {
      id: "auth",
      label: "Auth SDK",
      filename: "lib/vntez.ts",
      language: "typescript",
      badge: "Browser / PKCE",
      source: buildBrowserAuthSnippet(appId, redirectUri),
    },
    {
      id: "server-auth",
      label: "Next.js Auth Config",
      filename: "lib/vntez-auth.ts",
      language: "typescript",
      badge: "Server Credentials",
      source: buildServerAuthSnippet(clientType),
      note: "Requires @vntez/sdk 0.6.0 or later. Keep this module server-only.",
    },
    {
      id: "next",
      label: "Next.js",
      filename: "app/api/auth/[...vntez]/route.ts",
      language: "typescript",
      badge: "App Router",
      source: buildNextRouteSnippet(clientType),
      note: "Import the server Auth capability from lib/vntez-auth.ts.",
    },
    {
      id: "verify",
      label: "JWT Verify",
      filename: "lib/verify-token.ts",
      language: "typescript",
      badge: "Server / Edge",
      source: buildVerifySnippet(appId),
    },
    {
      id: "env",
      label: ".env.local",
      filename: ".env.local",
      language: "dotenv",
      badge: "Environment",
      source: buildEnvSnippet(appId, clientType, secret, sessionSecret),
      note: "Console generates this session secret securely. Save the same value on every server instance; regenerate only when rotating sessions.",
    },
  ]
}
