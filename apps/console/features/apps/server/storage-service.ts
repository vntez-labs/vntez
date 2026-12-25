import "server-only";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getStoredApps } from "../../storage/server/storage-content";
import { getDefaultAppPermissions, getDefaultMetadata } from "./repository";
import type { AppItem, AppDocPage, AppLegalDocument } from "@workspace/ui/lib/content-types";

import { fetchAppMetadataMap } from "./metadata-storage";
export { fetchAppMetadataMap } from "./metadata-storage";
export { saveFullAppWorkspace } from "./workspace-save";

export async function getFullAppWorkspace(id: string): Promise<AppItem | null> {
  const apps = await getStoredApps(true);
  const app = apps.find((a) => a.id === id);
  if (!app) return null;

  const supabase = getSupabaseAdminClient();
  const metaMap = await fetchAppMetadataMap();
  const defaultMeta = metaMap[id] || getDefaultMetadata(app);
  const defaultPermissions = getDefaultAppPermissions(id);
  let secretPrefix: string | null = null;
  let ownerId: string | null = null;
  let contactEmail: string | null = null;
  let clientSecretUpdatedAt: string | null = null;
  const { data: clientData } = await supabase
    .from("apps")
    .select("secret_prefix, owner_id, contact_email, redirect_uris, client_type, created_at, updated_at")
    .eq("id", id)
    .maybeSingle();
  try {
    const { data: secretAudit, error: auditError } = await supabase.from("audit_logs")
      .select("created_at")
      .eq("target_id", id)
      .in("action", ["app.secret_created", "app.secret_rotated"])
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!auditError) clientSecretUpdatedAt = secretAudit?.created_at || null;
  } catch {
    clientSecretUpdatedAt = null;
  }
  secretPrefix = clientData?.secret_prefix || null;
  ownerId = clientData?.owner_id || null;
  contactEmail = clientData?.contact_email || null;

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
  let roles = defaultPermissions.roles;
  let resources = defaultPermissions.resources;
  let rolePermissions = defaultPermissions.rolePermissions;
  try {
    const { data: roleRows, error: rolesError } = await supabase
      .from("iam_roles")
      .select("id, name, description")
      .eq("app_id", id)
      .order("name", { ascending: true });
    if (rolesError) throw rolesError;
    if (roleRows?.length) {
      const roleIds = roleRows.map((role) => role.id);
      const { data: permissionRows, error: permissionsError } = await supabase
        .from("iam_role_permissions")
        .select("role_id, permission")
        .in("role_id", roleIds);
      if (permissionsError) throw permissionsError;

      roles = roleRows.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description || "",
        isSystem: defaultPermissions.roles.some((item) => item.id === role.id),
      }));
      rolePermissions = Object.fromEntries(roles.map((role) => [role.id, []]));
      for (const item of permissionRows || []) {
        const permission = normalizePermission(item.permission, id);
        rolePermissions[item.role_id] = [...(rolePermissions[item.role_id] || []), permission];
      }
      resources = [...new Set([
        ...defaultPermissions.resources,
        ...Object.values(rolePermissions)
          .flatMap((items) => items.map((item) => item.split(":", 1)[0]))
          .filter((item): item is string => Boolean(item)),
      ])];
    }
  } catch (err) {
    console.warn("Could not query app IAM roles from Supabase:", err);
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
    clientId: id,
    clientType: clientData?.client_type || null,
    createdAt: clientData?.created_at || null,
    updatedAt: clientData?.updated_at || app.updatedAt,
    color: defaultMeta.color,
    platforms: defaultMeta.platforms,
    ctaLink: defaultMeta.ctaLink,
    ownerId,
    contactEmail,
    redirectUris: Array.isArray(clientData?.redirect_uris) && clientData.redirect_uris.length
      ? clientData.redirect_uris
      : defaultMeta.redirectUris,
    isInternal: defaultMeta.isInternal,
    secretPrefix,
    clientSecretUpdatedAt,
    roles,
    resources,
    rolePermissions,
    docsPages,
    legalDocuments,
    docsMdx: docsPages?.[0]?.content || "",
    remoteConfig,
  };
}

function normalizePermission(permission: string, appId: string) {
  const prefix = `${appId}:`;
  return permission.startsWith(prefix) ? permission.slice(prefix.length) : permission;
}
