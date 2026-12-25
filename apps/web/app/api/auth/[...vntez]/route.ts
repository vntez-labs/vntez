import { createAuthHandler } from "@vntez/sdk/next";
import { auth as serverAuth } from "@/lib/vntez-auth";

export const runtime = "nodejs";

export const auth = createAuthHandler(serverAuth, {
  basePath: "/api/auth",
  defaultRedirect: "/",
  postLogoutPath: "/",
});

export const { GET, POST } = auth;
