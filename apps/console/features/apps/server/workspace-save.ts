import "server-only";
import { APP_PUBLIC_COLUMNS, toPublicApp } from "@workspace/ui/lib/public-app";
import type { AppItem } from "@workspace/ui/lib/content-types";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { DatabaseConflictError, isUniqueViolation } from "../../database/model/errors";
import { toIsoDate } from "@workspace/common";
import { saveAppsDatabase, saveAppsSnapshot } from "./public-storage";
import { encryptMetadata, fetchAppMetadataMap, saveEncryptedMetadata } from "./metadata-storage";
import { logAudit } from "../../audit-logs/server/audit-log";

function persistentRoleId(appId: string, roleId: string) {
  return roleId.startsWith(`${appId}:`) ? roleId : `${appId}:${roleId}`;
}

function databasePermission(permission: string, appId: string) {
  const prefix = `${appId}:`;
  return permission.startsWith(prefix) ? permission.slice(prefix.length) : permission;
}

async function writeRoleMatrix(app: AppItem, actorId?: string | null, auditChange = false) {
  const supabase = getSupabaseAdminClient();
  const roles = (app.roles || []).map((role) => ({
    id: persistentRoleId(app.id, role.id),
    app_id: app.id,
    name: role.name.trim(),
    description: role.description?.trim() || null,
    updated_at: new Date().toISOString(),
  }));
  const roleIds = roles.map((role) => role.id);
  const { data: existing, error: lookupError } = await supabase
    .from("iam_roles")
    .select("id")
    .eq("app_id", app.id);
  if (lookupError) throw lookupError;

  const staleIds = (existing || []).map((role) => role.id).filter((id) => !roleIds.includes(id));
  if (staleIds.length) {
    const { error } = await supabase.from("iam_roles").delete().in("id", staleIds);
    if (error) throw error;
  }
  if (roles.length) {
    const { error } = await supabase.from("iam_roles").upsert(roles, { onConflict: "id" });
    if (error) {
      if (isUniqueViolation(error)) throw new DatabaseConflictError("A role with this name already exists for the application");
      throw error;
    }
    const { error: deleteError } = await supabase.from("iam_role_permissions").delete().in("role_id", roleIds);
    if (deleteError) throw deleteError;
  }

  const permissions = (app.roles || []).flatMap((role) =>
    (app.rolePermissions?.[role.id] || []).map((permission) => ({
      role_id: persistentRoleId(app.id, role.id),
      permission: databasePermission(permission, app.id),
    }))
  );
  if (permissions.length) {
    const { error } = await supabase.from("iam_role_permissions").upsert(permissions, {
      onConflict: "role_id,permission",
    });
    if (error) {
      if (isUniqueViolation(error)) throw new DatabaseConflictError("Duplicate role permission");
      throw error;
    }
  }
  if (auditChange) {
    await logAudit({
      actorId,
      appId: app.id,
      action: "iam.app_roles_permissions.updated",
      targetType: "iam_roles",
      targetId: app.id,
      changes: { roleCount: roles.length, permissionCount: permissions.length },
    });
  }
}

async function deleteMissingSlugs(table: "app_docs_pages" | "app_legal_docs", appId: string, slugs: string[]) {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase.from(table).select("slug").eq("app_id", appId);
  if (error) throw error;
  for (const row of data || []) {
    if (!slugs.includes(row.slug)) {
      const { error: deleteError } = await supabase.from(table).delete().eq("app_id", appId).eq("slug", row.slug);
      if (deleteError) throw deleteError;
    }
  }
}

async function writeWorkspaceDocuments(app: AppItem) {
  const supabase = getSupabaseAdminClient();
  const now = new Date().toISOString();
  const pages = app.docsPages || [];
  await deleteMissingSlugs("app_docs_pages", app.id, pages.map((page) => page.slug));
  if (pages.length) {
    const rows = pages.map((page, index) => ({
      id: `${app.id}:${page.slug}`, app_id: app.id, slug: page.slug, title: page.title,
      order_index: page.order || index + 1, content: page.content, updated_at: now,
    }));
    const { error } = await supabase.from("app_docs_pages").upsert(rows, { onConflict: "app_id,slug" });
    if (error) {
      if (isUniqueViolation(error)) throw new DatabaseConflictError("A documentation slug already exists for this application");
      throw error;
    }
  }

  const documents = app.legalDocuments || [];
  await deleteMissingSlugs("app_legal_docs", app.id, documents.map((doc) => doc.slug));
  if (documents.length) {
    const rows = documents.map((doc) => ({
      id: `${app.id}:${doc.slug}`, app_id: app.id, slug: doc.slug, title: doc.title,
      version: doc.version || "1.0", effective_date: toIsoDate(doc.effectiveDate, "2026-11-01"),
      content: doc.content, updated_at: now,
    }));
    const { error } = await supabase.from("app_legal_docs").upsert(rows, { onConflict: "app_id,slug" });
    if (error) {
      if (isUniqueViolation(error)) throw new DatabaseConflictError("A legal document slug already exists for this application");
      throw error;
    }
  }
}

export async function saveFullAppWorkspace(app: AppItem, actorId?: string | null, auditIamChange = false): Promise<boolean> {
  const supabase = getSupabaseAdminClient();
  const metaMap = await fetchAppMetadataMap();
  metaMap[app.id] = {
    clientId: app.id,
    redirectUris: app.redirectUris || [],
    isInternal: Boolean(app.isInternal),
    color: app.color || "#E5484D",
    platforms: app.platforms || [],
    ctaLink: app.ctaLink || `/docs/${app.id}`,
    docsPages: app.docsPages || [],
    legalDocuments: app.legalDocuments || [],
    remoteConfig: app.remoteConfig || {},
  };
  const encryptedMetadata = encryptMetadata(metaMap);

  let stage = "application database";
  try {
    await saveAppsDatabase([app]);
    stage = "remote config";
    if (app.remoteConfig) {
      const { error } = await supabase.from("app_remote_configs").upsert([{
        app_id: app.id, config: app.remoteConfig,
        is_enabled: app.remoteConfig.enabled !== false, updated_at: new Date().toISOString(),
      }], { onConflict: "app_id" });
      if (error) throw error;
    }
    stage = "IAM roles and permissions";
    await writeRoleMatrix(app, actorId, auditIamChange);
    stage = "application documents";
    await writeWorkspaceDocuments(app);
    stage = "encrypted application metadata";
    await saveEncryptedMetadata(encryptedMetadata);
    stage = "public snapshot";
    const { data, error } = await supabase.from("apps").select(APP_PUBLIC_COLUMNS).order("name", { ascending: true });
    if (error || !data) throw error || new Error("Snapshot source read failed");
    const apps = data.map((item) => toPublicApp(item)).filter((item) => item.id !== app.id);
    apps.unshift(toPublicApp(app));
    await saveAppsSnapshot(apps);
    return true;
  } catch (error) {
    if (error instanceof DatabaseConflictError) throw error;
    throw new Error(`Application save failed at ${stage}; earlier writes may be committed. Retry or reconcile before continuing`);
  }
}
