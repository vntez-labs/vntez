import { openapi } from "@/lib/openapi";

export const { GET, POST, PUT, DELETE, PATCH, HEAD } = openapi.createProxy({
  allowedOrigins: [
    "https://iam.hnamhocit.workers.dev",
    "https://upload.hnamhocit.workers.dev",
  ],
});
