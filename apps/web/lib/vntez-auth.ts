import "server-only";
import { getAuth, initializeServerApp } from "@vntez/sdk/next";
import { requireEnv } from "@workspace/common/env";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

const app = initializeServerApp({
  clientId: requireEnv("VNTEZ_CLIENT_ID", process.env.VNTEZ_CLIENT_ID),
  clientSecret: process.env.VNTEZ_CLIENT_SECRET,
  iamUrl: process.env.VNTEZ_IAM_URL || PUBLIC_CONFIG.urls.iamIssuer,
  sessionSecret: requireEnv("VNTEZ_SESSION_SECRET", process.env.VNTEZ_SESSION_SECRET, 16),
});

export const auth = getAuth(app);
