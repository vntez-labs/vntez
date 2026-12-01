import { afterAll, beforeEach, expect, mock, test } from "bun:test";
mock.module("server-only", () => ({}));
const prior = { ...process.env }, priorFetch = globalThis.fetch;
process.env.NEXT_PUBLIC_SUPABASE_URL = "https://fixture.invalid";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "fixture-public";
process.env.SUPABASE_SERVICE_ROLE_KEY = "fixture-service";
const { APP_PUBLIC_COLUMNS } = await import("../packages/ui/src/lib/public-app.ts");
const { saveAppsDatabase, getStoredApps } = await import("../apps/console/lib/apps-public-storage.ts");
const { createClientRequest, updateClientRequest, approveClientRequest, getAllClientRequests, deleteClientRequest } = await import("../apps/console/lib/client-requests.ts");
const { addBlogComment, readComments, deleteBlogComment } = await import("../packages/ui/src/lib/blog-comments.ts");
const allowed = ["id", "name", "description", "release_date", "avatar_url", "illustration_key", "status", "homepage_url", "app_type"];
let calls = [], exists = true, failWrite = false;
beforeEach(() => {
  calls = []; exists = true; failWrite = false;
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(String(input)), method = options.method || "GET";
    const table = url.pathname.split("/").pop();
    const body = options.body ? JSON.parse(options.body) : null;
    const headers = new Headers(options.headers);
    calls.push({ url, method, table, body, headers });
    if (method === "GET") {
      const fields = (url.searchParams.get("select") || "").split(",");
      if (table === "apps" && headers.get("apikey") === "fixture-public") {
        expect(fields.every(c => allowed.includes(c))).toBe(true);
        expect(url.searchParams.get("order")).toBe("name.asc");
        return Response.json([{ id: "app", name: "App" }]);
      }
      return Response.json(exists ? { id: "app" } : null);
    }
    if (failWrite) return Response.json({ message: "fixture denied" }, { status: 403 });
    return new Response(null, { status: 201 });
  };
});
afterAll(() => { process.env = prior; globalThis.fetch = priorFetch; mock.restore(); });
test("public apps use only granted columns and permitted ordering", async () => {
  expect(APP_PUBLIC_COLUMNS.split(",").sort()).toEqual(allowed.sort());
  expect((await getStoredApps())[0].id).toBe("app");
});
test("metadata edits never overwrite existing OAuth security fields", async () => {
  await saveAppsDatabase([{ id: "app", name: "App", description: "Desc", platforms: [], status: "active" }]);
  const write = calls.find(c => c.method === "PATCH");
  expect(write).toBeDefined();
  for (const key of ["client_type", "app_secret", "redirect_uris", "is_internal", "roles", "permissions", "url", "category"]) expect(write.body).not.toHaveProperty(key);
  exists = false; calls = [];
  await saveAppsDatabase([{ id: "new", name: "New", description: "Desc", platforms: [] }]);
  const created = calls.find(c => c.method === "POST");
  expect(created.body.client_type).toBeNull(); expect(created.body.redirect_uris).toEqual([]);
});
test("request submission uses restricted INSERT columns and requests no representation", async () => {
  const input = { applicant_name: "Applicant", applicant_email: "A@EXAMPLE.TEST", project_name: "App", project_idea: "Idea", requested_redirect_uris: ["https://app.test/cb"] };
  expect((await createClientRequest(input)).status).toBe("pending");
  expect(calls).toHaveLength(1);
  const call = calls[0]; expect(call.table).toBe("app_requests"); expect(call.method).toBe("POST");
  expect(call.headers.get("apikey")).toBe("fixture-public");
  expect(Object.keys(call.body).sort()).toEqual(["id", "app_name", "team_email", "redirect_uris", "url"].sort());
  expect(call.headers.get("prefer") || "").not.toContain("return=representation");
  failWrite = true; await expect(createClientRequest(input)).rejects.toThrow("save failed");
});
function fixtureDb() {
  const rows = [], writes = []; let denied = false;
  return { rows, writes, deny() { denied = true; }, from(table) {
    let op = "read", payload, head = false; const filters = [];
    const q = { select(_fields, options) { head = options?.head; return q; }, order() { return q; },
      eq(k,v) { filters.push(r => r[k] === v); return q; }, in(k,v) { filters.push(r => v.includes(r[k])); return q; },
      insert(value) { op = "insert"; payload = value; return q; }, update(value) { op = "update"; payload = value; return q; },
      delete() { op = "delete"; return q; }, maybeSingle() { return Promise.resolve({ data: { slug: "post", id: "parent" }, error: null }); },
      then(resolve, reject) { return Promise.resolve().then(() => {
        if (op !== "read") { writes.push({ table, op, payload }); if (denied) return { error: { message: "fixture denied" } }; }
        if (table === "blog_comments" && op === "insert") rows.push(payload);
        if (table === "blog_comments" && op === "delete") for (let i=rows.length-1;i>=0;i--) if (filters.every(f=>f(rows[i]))) rows.splice(i,1);
        const data = rows.filter(r => filters.every(f=>f(r)));
        return { data: head ? null : data, count: data.length, error: null };
      }).then(resolve,reject); } }; return q;
  } };
}
test("comments persist in blog_comments, map fields, and remove descendants regardless of order", async () => {
  const db = fixtureDb();
  const result = await addBlogComment(db, "post", "Author", "Content");
  expect(result.count).toBe(1); expect(result.comment.author).toBe("Author");
  expect(db.writes[0].table).toBe("blog_comments");
  const parent = result.comment.id;
  db.rows.unshift({ id: "grandchild", post_slug: "post", parent_id: "child", author: "A", content: "C" },
    { id: "child", post_slug: "post", parent_id: parent, author: "A", content: "C" });
  expect((await readComments(db, "post")).post).toHaveLength(3);
  expect((await deleteBlogComment(db, "post", parent)).count).toBe(0);
  expect(db.writes.filter(w => w.table === "blog_posts").every(w => !Object.hasOwn(w.payload, "comments"))).toBe(true);
});
test("comment write failures never produce success", async () => {
  const db = fixtureDb(); db.deny();
  await expect(addBlogComment(db, "post", "Author", "Content")).rejects.toThrow("save failed");
});

test("public blog reads keep valid ordering and load normalized comments", async () => {
  const { fetchLiveBlogPosts } = await import("../packages/ui/src/lib/content-service.ts");
  const queries = [];
  globalThis.fetch = async input => {
    const url = new URL(String(input)); queries.push(url);
    if (url.pathname.endsWith("blog_posts")) return Response.json([{ slug: "post", title: "Post" }]);
    if (url.pathname.endsWith("blog_comments")) return Response.json([{ id: "comment", post_slug: "post", author: "Author", content: "Text" }]);
    throw new Error("Unexpected service request");
  };
  const posts = await fetchLiveBlogPosts();
  expect(queries).toHaveLength(2);
  expect(queries[0].searchParams.get("order")).toBe("created_at.desc");
  expect(posts[0].comments[0].id).toBe("comment");
});

test("automated approval and generic approval updates are disabled before database access", async () => {
  await expect(approveClientRequest("fixture")).rejects.toThrow("temporarily unavailable");
  await expect(updateClientRequest("fixture", {status:"approved"})).rejects.toThrow("temporarily unavailable");
  await expect(updateClientRequest("fixture", {approved_client_id:"forged"})).rejects.toThrow("temporarily unavailable");
  expect(calls).toHaveLength(0);
});

test("request listing, rejection and deletion remain available without provisioning OAuth", async () => {
  const row = { id:"request",app_name:"App",team_email:"app@example.test",redirect_uris:[],url:null,status:"pending",created_at:"2026-12-01" };
  const operations=[];
  globalThis.fetch=async (input,options={}) => {
    const url=new URL(String(input)); const method=options.method || "GET";
    operations.push({table:url.pathname.split("/").pop(),method});
    if (method === "GET") return Response.json([row]);
    if (method === "PATCH") return Response.json({...row,...JSON.parse(options.body)});
    return new Response(null,{status:204});
  };
  expect((await getAllClientRequests()).records[0].project_name).toBe("App");
  expect((await updateClientRequest("request",{status:"rejected"})).status).toBe("rejected");
  expect(await deleteClientRequest("request")).toBe(true);
  expect(operations.map(o=>o.method)).toEqual(["GET","PATCH","DELETE"]);
  expect(operations.every(o=>o.table === "app_requests")).toBe(true);
});
