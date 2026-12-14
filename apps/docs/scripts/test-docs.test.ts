import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import {
  API_SPEC_REGISTRY,
  getPublicApiSpecs,
} from "../src/lib/openapi/registry";
import {
  extractOperationsFromDocument,
  isSafeReference,
  loadLocalPublicSpec,
  parseOpenApiDocument,
  validateOpenApiDocument,
} from "../src/lib/openapi/validator";
import {
  DEFAULT_LOCALE,
  DICTIONARIES,
  detectLocaleFromPath,
  withLocalePath,
} from "../src/lib/i18n";
import { highlightCodeHtml, normalizeCodeString } from "../src/lib/shiki";

describe("OpenAPI Registry & Security", () => {
  test("never exposes internal API specifications publicly", () => {
    const publicSpecs = getPublicApiSpecs();
    expect(publicSpecs.length).toBeGreaterThanOrEqual(2);
    expect(publicSpecs.every((s) => s.visibility === "public")).toBe(true);
    expect(publicSpecs.some((s) => s.serviceId === "telebot-internal")).toBe(false);
    expect(API_SPEC_REGISTRY.some((s) => s.visibility === "internal")).toBe(true);
  });

  test("blocks unsafe SSRF / local filesystem $ref targets", () => {
    expect(isSafeReference("#/components/schemas/TokenResponse")).toBe(true);
    expect(isSafeReference("https://iam.hnamhocit.workers.dev/spec.json")).toBe(true);
    expect(isSafeReference("http://127.0.0.1:8080/internal.json")).toBe(false);
    expect(isSafeReference("http://169.254.169.254/latest/meta-data")).toBe(false);
    expect(isSafeReference("file:///etc/passwd")).toBe(false);
    expect(isSafeReference("https://evil.example.com/spec.json")).toBe(false);
  });

  test("validates VNTEZ IAM OpenAPI 3.1.0 public spec and extracts operations", () => {
    const doc = loadLocalPublicSpec("openapi/vntez-iam.openapi.json");
    const report = validateOpenApiDocument(doc);
    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.openApiVersion).toBe("3.1.0");
    expect(report.operationCount).toBeGreaterThanOrEqual(8);

    const ops = extractOperationsFromDocument(doc, "vntez-iam", "VNTEZ IAM", "/api/vntez-iam");
    expect(ops.some((o) => o.method === "POST" && o.path === "/oauth/token")).toBe(true);
    expect(ops.some((o) => o.path.startsWith("/api/clients"))).toBe(false);
  });

  test("validates Edge Storage OpenAPI 3.0.3 public spec", () => {
    const doc = loadLocalPublicSpec("openapi/edge-storage.openapi.json");
    const report = validateOpenApiDocument(doc);
    expect(report.valid).toBe(true);
    expect(report.errors).toEqual([]);
    expect(report.openApiVersion).toBe("3.0.3");
    expect(report.detectedFeatures.multipartUploads).toBe(true);
    expect(report.detectedFeatures.binaryContent).toBe(true);
  });

  test("validates comprehensive OpenAPI 3.1.0 YAML fixture features", () => {
    const fixturePath = path.resolve(
      process.cwd(),
      "src/lib/openapi/__fixtures__/comprehensive-3.1.yaml"
    );
    const raw = fs.readFileSync(fixturePath, "utf-8");
    const doc = parseOpenApiDocument(raw);
    const report = validateOpenApiDocument(doc);

    expect(report.valid).toBe(true);
    expect(report.detectedFeatures.serverVariables).toBe(true);
    expect(report.detectedFeatures.pathParams).toBe(true);
    expect(report.detectedFeatures.queryParams).toBe(true);
    expect(report.detectedFeatures.headerParams).toBe(true);
    expect(report.detectedFeatures.cookieParams).toBe(true);
    expect(report.detectedFeatures.multipleContentTypes).toBe(true);
    expect(report.detectedFeatures.multipartUploads).toBe(true);
    expect(report.detectedFeatures.binaryContent).toBe(true);
    expect(report.detectedFeatures.responseHeaders).toBe(true);
    expect(report.detectedFeatures.securitySchemes).toBe(true);
    expect(report.detectedFeatures.deprecatedOperations).toBe(true);
    expect(report.detectedFeatures.readOnlyWriteOnly).toBe(true);
    expect(report.detectedFeatures.compositionKeywords.oneOf).toBe(true);
    expect(report.detectedFeatures.compositionKeywords.anyOf).toBe(true);
    expect(report.detectedFeatures.compositionKeywords.allOf).toBe(true);
    expect(report.detectedFeatures.compositionKeywords.discriminator).toBe(true);
    expect(report.detectedFeatures.callbacks).toBe(true);
    expect(report.detectedFeatures.webhooks).toBe(true);
  });
});

describe("English-first Localization", () => {
  test("defaults to English and preserves paths when switching locales", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(detectLocaleFromPath("/")).toBe("en");
    expect(detectLocaleFromPath("/api/vntez-iam")).toBe("en");
    expect(detectLocaleFromPath("/vi")).toBe("vi");
    expect(detectLocaleFromPath("/vi/api/vntez-iam")).toBe("vi");

    expect(withLocalePath("/api/vntez-iam", "vi")).toBe("/vi/api/vntez-iam");
    expect(withLocalePath("/vi/api/vntez-iam", "en")).toBe("/api/vntez-iam");
    expect(withLocalePath("/", "vi")).toBe("/vi");
    expect(withLocalePath("/vi", "en")).toBe("/");
  });

  test("EN and VI dictionaries have matching top-level sections", () => {
    expect(Object.keys(DICTIONARIES.en).sort()).toEqual(
      Object.keys(DICTIONARIES.vi).sort()
    );
  });
});

describe("Shiki Syntax Highlighting", () => {
  test("produces dual-theme colored syntax tokens and strips blank leading lines", async () => {
    const code = "\nconst token = 'abc';\nconsole.log(token);\n";
    expect(normalizeCodeString(code)).toBe("const token = 'abc';\nconsole.log(token);");

    const html = await highlightCodeHtml(code, "typescript");
    expect(html).toContain("--shiki-light:");
    expect(html).toContain("--shiki-dark:");
    expect(html).toContain("class=\"shiki");
  });
});
