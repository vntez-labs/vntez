import { createVntezAuthHandler } from "@vntez/sdk/next";
import { requireEnv } from "@workspace/common/env";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

export const runtime = "nodejs";

export const auth = createVntezAuthHandler({
  clientId: requireEnv("VNTEZ_CLIENT_ID", process.env.VNTEZ_CLIENT_ID),
  clientSecret: process.env.VNTEZ_CLIENT_SECRET,
  iamUrl: PUBLIC_CONFIG.urls.iamIssuer,
  sessionSecret: requireEnv("VNTEZ_SESSION_SECRET", process.env.VNTEZ_SESSION_SECRET, 16),
  basePath: "/api/auth",
  defaultRedirect: "/",
  postLogoutPath: "/login",
});

export const { GET, POST } = auth;
