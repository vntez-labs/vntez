import "server-only";
import { APP_PUBLIC_COLUMNS, toPublicApp } from "@workspace/ui/lib/public-app";
import type { AppItem } from "@workspace/ui/lib/content-types";
import { getSupabaseAdminClient } from "./supabase";
import { saveAppsDatabase, saveAppsSnapshot } from "./apps-public-storage";
import { fetchAppMetadataMap, saveAppMetadataMap, encryptMetadata } from "./apps-metadata-storage";

export async function saveFullAppWorkspace(app: AppItem): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  // Preflight mandatory storage and encryption before any database mutation.
  const metaMap = await fetchAppMetadataMap();
  metaMap[app.id] = {
    clientId: app.clientId || `vntez_${app.id.replace(/-/g, "_")}`,
    clientSecret: app.clientSecret || "",
    redirectUris: app.redirectUris || [], isInternal: Boolean(app.isInternal),
    roles: app.roles || [], resources: app.resources || [],
    rolePermissions: app.rolePermissions || {}, docsPages: app.docsPages || [],
    legalDocuments: app.legalDocuments || [], remoteConfig: app.remoteConfig || {},
  };
  encryptMetadata(metaMap);
  let stage = "application database";
  try {
    await saveAppsDatabase([app]);
    const write = async (table: string, records: object[]) => {
      stage = table;
      const { error } = await supabase.from(table).upsert(records);
      if (error) throw new Error("Required database write failed");
    };
    if (app.remoteConfig) await write("app_remote_configs", [{
      app_id: app.id, config: app.remoteConfig,
      is_enabled: app.remoteConfig.enabled !== false, updated_at: new Date().toISOString(),
    }]);
    if (app.roles || app.resources || app.rolePermissions) await write("app_permissions", [{
      app_id: app.id, roles: app.roles || [], resources: app.resources || [],
      role_permissions: app.rolePermissions || {}, updated_at: new Date().toISOString(),
    }]);
    if (app.docsPages?.length) await write("app_docs_pages", app.docsPages.map((page, index) => ({
      id: `${app.id}:${page.slug}`, app_id: app.id, slug: page.slug, title: page.title,
      order_index: page.order || index + 1,
      content: page.content, updated_at: new Date().toISOString(),
    })));
    if (app.legalDocuments?.length) await write("app_legal_docs", app.legalDocuments.map((doc) => ({
      id: `${app.id}:${doc.slug}`, app_id: app.id, slug: doc.slug, title: doc.title,
      version: doc.version || "1.0", effective_date: doc.effectiveDate || "01/11/2026",
      content: doc.content, updated_at: new Date().toISOString(),
    })));
    stage = "encrypted metadata";
    await saveAppMetadataMap(metaMap);
    stage = "public snapshot";
    const { data, error } = await supabase.from("apps").select(APP_PUBLIC_COLUMNS)
      .order("name", { ascending: true });
    if (error || !data) throw new Error("Snapshot source read failed");
    const apps = data.map((item) => toPublicApp(item)).filter((item) => item.id !== app.id);
    apps.unshift(toPublicApp(app));
    await saveAppsSnapshot(apps);
    return true;
  } catch {
    // PostgREST and R2 cannot share a transaction. Never disguise partial commits as success.
    throw new Error(`Application save failed at ${stage}; earlier writes may be committed. Retry or reconcile before continuing`);
  }
}
