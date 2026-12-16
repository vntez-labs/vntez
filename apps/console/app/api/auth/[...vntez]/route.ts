import { createVntezAuthHandler } from "@vntez/sdk/next";

export const runtime = "nodejs";

export const auth = createVntezAuthHandler({
  clientId: process.env.VNTEZ_CLIENT_ID || "vntez",
  clientSecret: process.env.VNTEZ_CLIENT_SECRET,
  iamUrl: process.env.VNTEZ_IAM_URL || process.env.VNTEZ_BASE_URL,
  sessionSecret: process.env.VNTEZ_SESSION_SECRET!,
  basePath: "/api/auth",
  defaultRedirect: "/",
  postLogoutPath: "/login",
});

export const { GET, POST } = auth;
