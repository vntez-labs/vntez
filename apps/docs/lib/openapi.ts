import { createOpenAPI } from "fumadocs-openapi/server";
import { loader } from "fumadocs-core/source";
import vntezIamSpec from "@/public/openapi/vntez-iam.openapi.json";
import edgeStorageSpec from "@/public/openapi/edge-storage.openapi.json";
import analyticsSpec from "@/public/openapi/vntez-analytics.openapi.json";

export const openapi = createOpenAPI({
  input: {
    "vntez-iam": vntezIamSpec as unknown as Record<string, unknown>,
    "edge-storage": edgeStorageSpec as unknown as Record<string, unknown>,
    "vntez-analytics": analyticsSpec as unknown as Record<string, unknown>,
  },
  includeDocument: true,
  proxyUrl: "/api/proxy",
});

let cachedApiSource: ReturnType<typeof createApiLoader> | null = null;

async function createApiLoader() {
  const staticSrc = await openapi.staticSource({
    per: "operation",
    groupBy: "tag",
  });

  return loader({
    baseUrl: "/api-reference",
    source: staticSrc,
    plugins: [openapi.loaderPlugin()],
  });
}

export function getApiSource() {
  if (!cachedApiSource) {
    cachedApiSource = createApiLoader();
  }
  return cachedApiSource;
}
