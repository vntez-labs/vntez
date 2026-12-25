import "server-only";
import { APP_PUBLIC_COLUMNS, toPublicApp } from "@workspace/ui/lib/public-app";
import type { AppItem } from "@workspace/ui/lib/content-types";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { deleteAppMetadata } from "./metadata-storage";
import { deleteAppDatabase, saveAppsSnapshot } from "./public-storage";

export interface AppDeletionPlan {
  target: AppItem;
  remainingApps: AppItem[];
}

export async function prepareAppDeletion(appId: string): Promise<AppDeletionPlan> {
  const { data, error } = await getSupabaseAdminClient().from("apps")
    .select(APP_PUBLIC_COLUMNS).order("name", { ascending: true });
  if (error) throw new Error("Could not load application list for deletion");

  const apps = (data || []).map((row) => toPublicApp(row));
  const target = apps.find((app) => app.id === appId);
  if (!target) throw new Error("Application not found");
  return { target, remainingApps: apps.filter((app) => app.id !== appId) };
}

export async function deleteAppWorkspaceData(appId: string, remainingApps: AppItem[]) {
  await deleteAppMetadata(appId);
  await saveAppsSnapshot(remainingApps);
  await deleteAppDatabase(appId);
}
