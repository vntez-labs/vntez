import "server-only";
import { getSupabaseAdminClient } from "./supabase";
import { getStoredApps } from "./storage-content";
import { getDefaultMetadata } from "./apps-repository";
import type { AppItem, AppDocPage, AppLegalDocument } from "@workspace/ui/lib/content-types";

import { fetchAppMetadataMap } from "./apps-metadata-storage";
export { fetchAppMetadataMap, saveAppMetadataMap } from "./apps-metadata-storage";
export { saveFullAppWorkspace } from "./apps-workspace-save";

export async function getFullAppWorkspace(id: string): Promise<AppItem | null> {
  const apps = await getStoredApps();
  const app = apps.find((a) => a.id === id);
  if (!app) return null;

  const supabase = getSupabaseAdminClient();
  const metaMap = await fetchAppMetadataMap();
  const defaultMeta = metaMap[id] || getDefaultMetadata(app);

  // 1. Fetch Real Remote Config from Supabase
  let remoteConfig = defaultMeta.remoteConfig;
  try {
    const { data: rcData } = await supabase
      .from("app_remote_configs")
      .select("config, is_enabled")
      .eq("app_id", id)
      .maybeSingle();
    if (rcData?.config) {
      remoteConfig = {
        ...(rcData.config as Record<string, unknown>),
        enabled: rcData.is_enabled ?? true,
      };
    }
  } catch (err) {
    console.warn("Could not query app_remote_configs from Supabase:", err);
  }

  // 2. Fetch Real Permissions & Tailored Resources from Supabase
  let roles = defaultMeta.roles;
  let resources = defaultMeta.resources;
  let rolePermissions = defaultMeta.rolePermissions;
  try {
    const { data: permData } = await supabase
      .from("app_permissions")
      .select("roles, resources, role_permissions")
      .eq("app_id", id)
      .maybeSingle();
    if (permData) {
      if (Array.isArray(permData.roles) && permData.roles.length > 0) roles = permData.roles;
      if (Array.isArray(permData.resources) && permData.resources.length > 0) resources = permData.resources;
      if (permData.role_permissions && typeof permData.role_permissions === "object") {
        rolePermissions = permData.role_permissions;
      }
    }
  } catch (err) {
    console.warn("Could not query app_permissions from Supabase:", err);
  }

  // 3. Fetch Real MDX Docs Pages from Supabase
  let docsPages: AppDocPage[] = defaultMeta.docsPages;
  try {
    const { data: docsData } = await supabase
      .from("app_docs_pages")
      .select("slug, title, order_index, content, updated_at")
      .eq("app_id", id)
      .order("order_index", { ascending: true });
    if (docsData && docsData.length > 0) {
      docsPages = docsData.map((d) => ({
        slug: d.slug,
        title: d.title,
        category: "Documents",
        order: d.order_index,
        content: d.content,
        updatedAt: d.updated_at,
      }));
    }
  } catch (err) {
    console.warn("Could not query app_docs_pages from Supabase:", err);
  }

  // 4. Fetch Real Legal Documents from Supabase
  let legalDocuments: AppLegalDocument[] = defaultMeta.legalDocuments;
  try {
    const { data: legalData } = await supabase
      .from("app_legal_docs")
      .select("slug, title, version, effective_date, content, updated_at")
      .eq("app_id", id);
    if (legalData && legalData.length > 0) {
      legalDocuments = legalData.map((l) => ({
        slug: l.slug,
        title: l.title,
        version: l.version,
        effectiveDate: l.effective_date,
        content: l.content,
        updatedAt: l.updated_at,
      }));
    }
  } catch (err) {
    console.warn("Could not query app_legal_docs from Supabase:", err);
  }

  return {
    ...app,
    clientId: defaultMeta.clientId,
    clientSecret: defaultMeta.clientSecret,
    redirectUris: defaultMeta.redirectUris,
    isInternal: defaultMeta.isInternal,
    roles,
    resources,
    rolePermissions,
    docsPages,
    legalDocuments,
    docsMdx: docsPages?.[0]?.content || "",
    remoteConfig,
  };
}
