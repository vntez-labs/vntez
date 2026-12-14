import { createOpenAPI } from "fumadocs-openapi/server";
import { loader } from "fumadocs-core/source";
import { getApiProducts } from "./registry/products";

const openApiInputs = Object.fromEntries(
  getApiProducts().map((p) => [p.openApi!.serviceId, p.openApi!.specPath])
);

export const openapi = createOpenAPI({
  input: openApiInputs,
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
