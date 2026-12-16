import "server-only";
import { GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { APP_PUBLIC_COLUMNS, toPublicApp } from "@workspace/ui/lib/public-app";
import type { AppItem } from "@workspace/ui/lib/content-types";
import { supabase } from "./supabase-public";
import { getSupabaseAdminClient } from "./supabase";
import { getR2Client, getR2BucketName } from "./r2-client";

export async function getStoredApps(): Promise<AppItem[]> {
  try {
    const { data, error } = await supabase.from("apps")
      .select(APP_PUBLIC_COLUMNS).order("name", { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) return data.map((item) => toPublicApp(item));
  } catch {
    // Public reads may use the legacy R2 fallback, always through the same DTO.
  }
  try {
    const result = await getR2Client().send(new GetObjectCommand({
      Bucket: getR2BucketName(), Key: "apps.json",
    }));
    const parsed: unknown = JSON.parse(await result.Body?.transformToString() || "[]");
    return Array.isArray(parsed) ? parsed.map((item) => toPublicApp(item)) : [];
  } catch {
    return [];
  }
}

export async function saveAppsDatabase(apps: AppItem[]): Promise<void> {
  // Resolve privileged configuration before any storage writes.
  const admin = getSupabaseAdminClient();
  const publicApps = apps.map((item) => toPublicApp(item));
  if (publicApps.length > 0) {
    const records = publicApps.map((app) => ({
      id: app.id, name: app.name, description: app.description, homepage_url: app.url,
      app_type: app.category || null,
      release_date: app.releaseDate, avatar_url: app.avatarUrl,
      illustration_key: app.illustrationKey, status: app.status,
      updated_at: new Date().toISOString(),
    }));
    for (const record of records) {
      const { data: existing, error: lookupError } = await admin.from("apps").select("id").eq("id", record.id).maybeSingle();
      if (lookupError) throw new Error("Application database lookup failed");
      const result = existing
        ? await admin.from("apps").update(record).eq("id", record.id)
        : await admin.from("apps").insert({ ...record, redirect_uris: [], client_type: null });
      if (result.error) throw new Error("Application database save failed; no R2 snapshot was published");
    }
  }
}

export async function saveAppsSnapshot(apps: AppItem[]): Promise<void> {
  const publicApps = apps.map((item) => toPublicApp(item));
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
  await Promise.all([
    admin.from("app_remote_configs").delete().eq("app_id", id),
    admin.from("app_permissions").delete().eq("app_id", id),
    admin.from("app_docs_pages").delete().eq("app_id", id),
    admin.from("app_legal_docs").delete().eq("app_id", id),
  ]);
  const { error } = await admin.from("apps").delete().eq("id", id);
  if (error) throw new Error("Failed to delete application from database");
}

export async function saveStoredApps(apps: AppItem[]): Promise<boolean> {
  await saveAppsDatabase(apps);
  await saveAppsSnapshot(apps);
  return true;
}
