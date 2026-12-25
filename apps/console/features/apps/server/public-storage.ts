import "server-only";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { APP_PUBLIC_COLUMNS, toPublicApp } from "@workspace/ui/lib/public-app";
import type { AppItem } from "@workspace/ui/lib/content-types";
import { supabase } from "@/lib/supabase-public";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { getR2Client, getR2BucketName } from "@/lib/r2-client";
import { DatabaseConflictError, isUniqueViolation } from "../../database/model/errors";

async function deleteRelatedRows(query: PromiseLike<{ error: unknown }>) {
  const { error } = await query;
  if (error) throw new Error("Failed to delete application-related database records");
}

export async function getStoredApps(includeNonActive = false): Promise<AppItem[]> {
  try {
    const source = includeNonActive ? getSupabaseAdminClient() : supabase;
    const { data, error } = await source.from("apps")
      .select(APP_PUBLIC_COLUMNS).order("name", { ascending: true });
    if (!error && Array.isArray(data)) {
      const apps = data.map((item) => toPublicApp(item));
      return includeNonActive ? apps : apps.filter((app) => app.status === "active");
    }
  } catch {
    if (includeNonActive) return [];
    // Public reads may use the legacy R2 fallback, always through the same DTO.
  }
  if (includeNonActive) return [];
  try {
    const result = await getR2Client().send(new GetObjectCommand({
      Bucket: getR2BucketName(), Key: "apps.json",
    }));
    const parsed: unknown = JSON.parse(await result.Body?.transformToString() || "[]");
    const apps = Array.isArray(parsed) ? parsed.map((item) => toPublicApp(item)) : [];
    return includeNonActive ? apps : apps.filter((app) => app.status === "active");
  } catch {
    return [];
  }
}

export async function saveAppsDatabase(apps: AppItem[]): Promise<void> {
  // Resolve privileged configuration before any storage writes.
  const admin = getSupabaseAdminClient();
  if (apps.length > 0) {
    const records = apps.map((app) => ({
      app,
      metadata: {
        id: app.id, name: app.name, description: app.description, homepage_url: app.url,
        release_date: app.releaseDate, avatar_url: app.avatarUrl,
        status: app.status,
        updated_at: new Date().toISOString(),
      },
    }));
    for (const { app, metadata } of records) {
      const record = metadata;
      const { data: existing, error: lookupError } = await admin.from("apps").select("id").eq("id", record.id).maybeSingle();
      if (lookupError) throw new Error("Application database lookup failed");
      const result = existing
        ? await admin.from("apps").update({
            ...record,
            redirect_uris: app.redirectUris || [],
            is_internal: Boolean(app.isInternal),
            owner_id: app.ownerId || null,
            contact_email: app.contactEmail?.trim().toLowerCase() || null,
            secret_prefix: app.clientType === "public" ? null : app.secretPrefix || null,
            client_type: app.clientType || null,
            ...(app.clientType === "public" ? { app_secret: null } : {}),
          }).eq("id", record.id)
        : await admin.from("apps").insert({
            ...record,
            redirect_uris: app.redirectUris || [],
            is_internal: Boolean(app.isInternal),
            owner_id: app.ownerId || null,
            contact_email: app.contactEmail?.trim().toLowerCase() || null,
            secret_prefix: app.secretPrefix || null,
            app_secret: null,
            client_type: app.clientType || null,
          });
      if (result.error && isUniqueViolation(result.error)) throw new DatabaseConflictError("Application identifier already exists");
      if (result.error) throw new Error("Application database save failed; no R2 snapshot was published");
    }
  }
}

export async function saveAppsSnapshot(apps: AppItem[]): Promise<void> {
  const publicApps = apps.filter((item) => item.status === "active").map((item) => toPublicApp(item));
  try {
    await getR2Client().send(new PutObjectCommand({
      Bucket: getR2BucketName(), Key: "apps.json",
      Body: Buffer.from(JSON.stringify(publicApps, null, 2)), ContentType: "application/json",
    }));
  } catch {
    throw new Error("Application snapshot save failed; database changes may already be committed. Retry the save");
  }
}

export async function deleteAppDatabase(id: string): Promise<void> {
  const admin = getSupabaseAdminClient();

  const { data: roles, error: rolesError } = await admin.from("iam_roles")
    .select("id").eq("app_id", id);
  if (rolesError) throw new Error("Failed to load application roles for deletion");
  const roleIds = (roles || []).map((role) => role.id);

  await deleteRelatedRows(admin.from("iam_user_roles").delete().eq("app_id", id));
  await deleteRelatedRows(admin.from("app_docs_pages").delete().eq("app_id", id));
  await deleteRelatedRows(admin.from("app_legal_docs").delete().eq("app_id", id));
  await deleteRelatedRows(admin.from("app_remote_config_versions").delete().eq("app_id", id));
  await deleteRelatedRows(admin.from("app_remote_configs").delete().eq("app_id", id));
  if (roleIds.length) {
    await deleteRelatedRows(admin.from("iam_user_roles").delete().in("role_id", roleIds));
    await deleteRelatedRows(admin.from("iam_role_permissions").delete().in("role_id", roleIds));
    await deleteRelatedRows(admin.from("iam_roles").delete().in("id", roleIds));
  }

  const { error } = await admin.from("apps").delete().eq("id", id);
  if (error) throw new Error("Failed to delete application from database");
}
