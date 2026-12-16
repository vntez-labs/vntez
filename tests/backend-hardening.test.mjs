import { afterAll, beforeEach, expect, mock, test } from "bun:test";

// In-memory fixtures only. Never load deployment environment files or contact services.
const originalEnv = { ...process.env };
const originalFetch = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.invalid";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test-public-key";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
process.env.APP_METADATA_ENCRYPTION_KEY = "ab".repeat(32);
mock.module("server-only", () => ({}));
const objects = new Map();
let storageFailure;
const storageCalls = [];
mock.module("../apps/console/lib/r2-client.ts", () => ({
  getR2BucketName: () => "test-bucket",
  getR2SignedDownloadUrl: async () => "https://example.invalid/download",
  getR2Client: () => ({ send: async (command) => {
    const input = command.input;
    storageCalls.push({ command: command.constructor.name, key: input.Key });
    if (storageFailure === input.Key) throw new Error("fixture storage failure");
    if (command.constructor.name === "PutObjectCommand") {
      objects.set(input.Key, input.Body.toString());
      return {};
    }
    if (!objects.has(input.Key)) throw Object.assign(new Error("missing fixture"), { name: "NoSuchKey" });
    return { Body: { transformToString: async () => objects.get(input.Key) } };
  } }),
}));
let authorized = true;
mock.module("../apps/console/lib/admin-guard.ts", () => ({
  verifyAdminSession: async () => authorized
    ? { authorized: true, user: { sub: "test-admin" } }
    : { authorized: false, status: 403, error: "Forbidden" },
}));
const { toPublicApp } = await import("../packages/ui/src/lib/public-app.ts");
const { toPublicConfig } = await import("../packages/ui/src/lib/public-config.ts");
const consoleClients = await import("../apps/console/lib/supabase.ts");
const webClients = await import("../apps/web/lib/supabase.ts");
const storage = await import("../apps/console/lib/apps-public-storage.ts");
const metadata = await import("../apps/console/lib/apps-metadata-storage.ts");
const { saveFullAppWorkspace } = await import("../apps/console/lib/apps-workspace-save.ts");
const routes = await import("../apps/console/app/api/apps/route.ts");
const { fetchLiveApps } = await import("../packages/ui/src/lib/content-service.ts");
const app = { id: "test-app", name: "Test", description: "Fixture", platforms: ["Web"],
  status: "active", updatedAt: "2026-01-01", clientSecret: "fixture-sensitive-value",
  app_secret: "fixture-sensitive-value", apiKey: "fixture-sensitive-value",
  access_token: "fixture-sensitive-value", remoteConfig: { token: "fixture-sensitive-value" } };
let failTable;
let publicRows;
const databaseCalls = [];
let publicRestFallback;
beforeEach(() => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-key";
  process.env.APP_METADATA_ENCRYPTION_KEY = "ab".repeat(32);
  objects.clear(); storageCalls.length = 0; databaseCalls.length = 0;
  failTable = undefined; storageFailure = undefined; authorized = true;
  publicRows = [{ ...app }]; publicRestFallback = false;
  globalThis.fetch = async (input, options = {}) => {
    const url = String(input instanceof Request ? input.url : input);
    if (url.includes("signed-download-url")) return Response.json({ downloadUrl: "https://example.invalid/snapshot" });
    if (url.endsWith("/snapshot")) return Response.json([app]);
    const method = options.method || "GET";
    const table = new URL(url).pathname.split("/").pop();
    const headers = new Headers(options.headers);
    databaseCalls.push({ table, method, authorization: headers.get("Authorization"), url });
    if (table === failTable || (publicRestFallback && method === "GET")) {
      return Response.json({ message: "fixture failure", code: "42501" }, { status: 403 });
    }
    if (method === "GET") {
      if (new URL(url).searchParams.get("id")) return Response.json(publicRows[0] || null);
      return Response.json(publicRows);
    }
    return new Response(null, { status: 201 });
  };
});
afterAll(() => { globalThis.fetch = originalFetch; process.env = originalEnv; mock.restore(); });

function expectSafe(value) {
  const serialized = JSON.stringify(value);
  for (const field of ["clientSecret", "app_secret", "apiKey", "access_token", "fixture-sensitive-value"]) {
    expect(serialized).not.toContain(field);
  }
}

test("both admin factories fail closed, including whitespace configuration", () => {
  for (const key of [undefined, "", "   "]) {
    if (key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = key;
    expect(() => consoleClients.getSupabaseAdminClient()).toThrow("configuration is missing");
    expect(() => webClients.getSupabaseAdminClient()).toThrow("configuration is missing");
  }
  expect(databaseCalls).toHaveLength(0);
});

test("DTO removes unexpected and nested fields while preserving public contract", () => {
  const clean = toPublicApp({ ...app, url: "https://example.invalid", platforms: ["Web", { token: "bad" }],
    clientId: "public-client", redirectUris: ["https://example.invalid/callback"], isInternal: false });
  expectSafe(clean);
  expect(clean.clientId).toBe("public-client"); expect(clean.isInternal).toBe(false);
  expect(clean.platforms).toEqual(["Web"]);
  expect(toPublicApp({ id: "a" }).ctaLink).toBe("/docs/a");
  expect(toPublicApp({ id: "a" }).color).toBe("#E5484D");
  expect(toPublicApp({ id: "a", release_date: "today", cta_link: "/a" }).releaseDate).toBe("today");
});

test("public database and legacy R2 paths both apply DTOs and projections", async () => {
  const databaseApps = await storage.getStoredApps();
  expectSafe(databaseApps);
  expect(databaseCalls[0].authorization).toBe("Bearer test-public-key");
  expect(databaseCalls[0].url).not.toContain("select=*");
  failTable = "apps"; objects.set("apps.json", JSON.stringify([app]));
  const fallbackApps = await storage.getStoredApps();
  expectSafe(fallbackApps);
  expect(fallbackApps).toEqual(databaseApps);
  expectSafe((await (await routes.GET()).json()).apps);
});

test("shared public REST service and R2 fallback never forward service credentials", async () => {
  expectSafe(await fetchLiveApps());
  expect(databaseCalls[0].authorization).toBe("Bearer test-public-key");
  publicRestFallback = true;
  expectSafe(await fetchLiveApps());
});

test("missing admin configuration prevents database and R2 writes", async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  await expect(storage.saveStoredApps([app])).rejects.toThrow("configuration is missing");
  expect(databaseCalls).toHaveLength(0); expect(storageCalls).toHaveLength(0);
});

test("database error never publishes an R2 success fallback", async () => {
  failTable = "apps";
  await expect(storage.saveStoredApps([app])).rejects.toThrow("Application database");
  expect(storageCalls).toHaveLength(0);
});

test("successful writes use service role and publish only safe snapshots", async () => {
  expect(await storage.saveStoredApps([app])).toBe(true);
  expect(databaseCalls[0].authorization).toBe("Bearer test-service-key");
  expectSafe(JSON.parse(objects.get("apps.json")));
});

test("encrypted metadata roundtrips; tampering and missing keys fail closed", () => {
  const map = { "test-app": { clientId: "vntez_test_app", redirectUris: [], isInternal: true, docsPages: [], legalDocuments: [], remoteConfig: {} } };
  const encrypted = metadata.encryptMetadata(map);
  expect(encrypted).not.toContain(app.clientSecret);
  expect(metadata.decryptMetadata(encrypted)).toEqual(map);
  const tampered = JSON.parse(encrypted); tampered.tag = Buffer.alloc(16).toString("base64");
  expect(() => metadata.decryptMetadata(JSON.stringify(tampered))).toThrow();
  delete process.env.APP_METADATA_ENCRYPTION_KEY;
  expect(() => metadata.encryptMetadata(map)).toThrow("APP_METADATA_ENCRYPTION_KEY");
});

test("workspace saves check every required database stage and stop on error", async () => {
  const fullApp = { ...app, roles: [{ id: "viewer", name: "Viewer", description: "Read only" }],
    rolePermissions: { viewer: ["storage:read"] }, docsPages: [{ slug: "a", title: "A", content: "A" }],
    legalDocuments: [{ slug: "a", title: "A", content: "A" }] };
  const stages = {
    apps: "application database",
    app_remote_configs: "remote config",
    iam_roles: "IAM roles and permissions",
    iam_role_permissions: "IAM roles and permissions",
    app_docs_pages: "application documents",
    app_legal_docs: "application documents",
  };
  for (const [table, stage] of Object.entries(stages)) {
    failTable = table; storageCalls.length = 0;
    await expect(saveFullAppWorkspace(fullApp)).rejects.toThrow(`at ${stage}`);
    expect(storageCalls.filter((call) => call.command === "PutObjectCommand")).toHaveLength(0);
  }
});

test("metadata failures abort before writes and successful workspace saves preserve credentials privately", async () => {
  storageFailure = "private/apps-meta.enc.json";
  await expect(saveFullAppWorkspace(app)).rejects.toThrow("unavailable or invalid");
  expect(databaseCalls).toHaveLength(0);
  storageFailure = undefined;
  expect(await saveFullAppWorkspace(app)).toBe(true);
  expect(objects.has("apps_meta.json")).toBe(false);
  expect(metadata.decryptMetadata(objects.get("private/apps-meta.enc.json"))[app.id]).not.toHaveProperty("clientSecret");
  expectSafe(JSON.parse(objects.get("apps.json")));
});

test("authorized API write failures return errors and unauthorized requests cannot write", async () => {
  failTable = "apps";
  const request = () => new Request("https://example.invalid/api/apps", { method: "POST",
    body: JSON.stringify({ name: "Test", description: "Fixture" }) });
  expect((await routes.POST(request())).status).toBe(500);
  authorized = false; databaseCalls.length = 0;
  expect((await routes.POST(request())).status).toBe(403);
  expect(databaseCalls).toHaveLength(0);
});

test("R2 publication failure is reported after database commits", async () => {
  storageFailure = "apps.json";
  await expect(storage.saveStoredApps([app])).rejects.toThrow("may already be committed");
});

test("public remote config strips nested credential keys", () => {
  expect(toPublicConfig({ enabled: true, nested: [{ api_key: "bad", clientSecret: "bad", color: "red" }] }))
    .toEqual({ enabled: true, nested: [{ color: "red" }] });
});

test("authorized Console creation succeeds with complete required persistence", async () => {
  publicRows = [];
  const response = await routes.POST(new Request("https://example.invalid/api/apps", {
    method: "POST", body: JSON.stringify({ name: "Test", description: "Fixture" }),
  }));
  expect(response.status).toBe(200);
  expect((await response.json()).success).toBe(true);
  expectSafe(JSON.parse(objects.get("apps.json")));
});

test("legacy metadata remains untouched and private data takes precedence", async () => {
  const legacy = { old: { clientSecret: "legacy-fixture" } };
  objects.set("apps_meta.json", JSON.stringify(legacy));
  const sanitizedLegacy = { old: { clientId: "vntez_old", redirectUris: [], isInternal: true, docsPages: [], legalDocuments: [], remoteConfig: {} } };
  expect(await metadata.fetchAppMetadataMap()).toEqual(sanitizedLegacy);
  await metadata.saveAppMetadataMap({ newer: { clientSecret: "private-fixture" } });
  expect(JSON.parse(objects.get("apps_meta.json"))).toEqual(legacy);
  expect(await metadata.fetchAppMetadataMap()).toEqual({ newer: { clientId: "vntez_newer", redirectUris: [], isInternal: true, docsPages: [], legalDocuments: [], remoteConfig: {} } });
  process.env.APP_METADATA_ENCRYPTION_KEY = "cd".repeat(32);
  await expect(metadata.fetchAppMetadataMap()).rejects.toThrow("unavailable or invalid");
});

test("missing encryption configuration aborts workspace saves before database writes", async () => {
  delete process.env.APP_METADATA_ENCRYPTION_KEY;
  await expect(saveFullAppWorkspace(app)).rejects.toThrow("APP_METADATA_ENCRYPTION_KEY");
  expect(databaseCalls).toHaveLength(0);
});

test("metadata publication errors never return successful workspace saves", async () => {
  // First read must succeed; fail only the subsequent encrypted metadata write.
  objects.set("private/apps-meta.enc.json", metadata.encryptMetadata({}));
  let reads = 0;
  // Storage failure is switched on by the first database mutation, after preflight.
  const fixtureFetch = globalThis.fetch;
  globalThis.fetch = async (...args) => {
    reads++;
    storageFailure = "private/apps-meta.enc.json";
    return fixtureFetch(...args);
  };
  await expect(saveFullAppWorkspace(app)).rejects.toThrow("at encrypted application metadata");
  expect(reads).toBeGreaterThan(0);
  expect(objects.has("apps.json")).toBe(false);
});
