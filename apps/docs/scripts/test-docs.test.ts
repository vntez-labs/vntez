import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getApiProducts, getProductById, PRODUCT_REGISTRY } from "../lib/registry/products";
import { withLocale } from "../lib/i18n";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("Fumadocs product registry", () => {
  test("publishes only registered OpenAPI products with local specs", () => {
    const apiProducts = getApiProducts();
    expect(apiProducts.map((product) => product.id).sort()).toEqual(["edge-storage", "vntez-iam"]);

    for (const product of apiProducts) {
      const specPath = path.join(docsRoot, product.openApi!.specPath.replace(/^\.\//, ""));
      expect(fs.existsSync(specPath)).toBe(true);
      const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
      expect(spec.openapi).toBe(product.openApi!.openApiVersion);
      expect(Object.keys(spec.paths).length).toBeGreaterThan(0);
    }
  });

  test("resolves IAM API and product documentation metadata", () => {
    const iam = getProductById("vntez-iam");
    expect(iam?.openApi?.serviceId).toBe("vntez-iam");
    expect(iam?.supportedLocales).toEqual(["en", "vi", "zh", "ja"]);
    expect(PRODUCT_REGISTRY.every((product) => product.docsPath.startsWith("/docs/"))).toBe(true);
  });
});

describe("Documentation locale paths", () => {
  test("preserves content paths when switching supported languages", () => {
    expect(withLocale("/docs/cloud/vntez-iam", "vi")).toBe("/vi/docs/cloud/vntez-iam");
    expect(withLocale("/vi/docs/cloud/vntez-iam", "en")).toBe("/en/docs/cloud/vntez-iam");
    expect(withLocale("docs", "en")).toBe("/en/docs");
  });
});
