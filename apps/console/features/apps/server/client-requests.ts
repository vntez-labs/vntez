import crypto from "node:crypto";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { DatabaseConflictError, isUniqueViolation } from "@/features/database/model/errors";
import { generateAppSecret, getAppSecretPrefix, hashAppSecret } from "@/features/apps/server/repository";
import { logAudit } from "@/features/audit-logs/server/audit-log";
import { revokeOAuthRefreshTokens } from "@/lib/oauth-storage";
import type { AppSubmissionInput } from "@/features/database/model/row-types";
import { APP_PUBLIC_COLUMNS, toPublicApp } from "@workspace/ui/lib/public-app";
import { saveAppsSnapshot } from "@/features/apps/server/public-storage";
import type { ClientRequestRecord } from "../model/client-requests-types";

export * from "../model/client-requests-types";

const APP_REQUEST_COLUMNS =
  "id,name,description,owner_id,contact_email,redirect_uris,homepage_url,status,created_at";

export async function getAllClientRequests() {
  const { data, error } = await getSupabaseAdminClient().from("apps")
    .select(APP_REQUEST_COLUMNS)
    .in("status", ["pending", "active", "rejected", "draft"])
    .order("created_at", { ascending: false });
  if (error) throw error;
  return { records: (data || []).map(requestDTO), isUsingSupabase: true };
}

export async function createClientRequest(input: AppSubmissionInput & {
  owner_id: string;
  applicant_name?: string;
}): Promise<ClientRequestRecord> {
  const now = new Date().toISOString();
  const row = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    description: input.description.trim(),
    owner_id: input.owner_id,
    contact_email: input.contact_email.trim().toLowerCase(),
    redirect_uris: input.redirect_uris,
    client_type: "confidential",
    homepage_url: input.homepage_url,
    status: "pending",
    created_at: now,
    updated_at: now,
  };
  const { data, error } = await getSupabaseAdminClient().from("apps")
    .insert(row).select(APP_REQUEST_COLUMNS).single();
  if (error) {
    if (isUniqueViolation(error)) throw new DatabaseConflictError("An application with this ID already exists");
    throw error;
  }
  return requestDTO({ ...data, applicant_name: input.applicant_name });
}

export async function updateClientRequest(id: string, updates: Partial<ClientRequestRecord>) {
  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (updates.status) patch.status = updates.status;
  if (updates.project_name !== undefined) patch.name = updates.project_name.trim();
  if (updates.applicant_email !== undefined) patch.contact_email = updates.applicant_email.trim().toLowerCase();
  if (updates.project_idea !== undefined) patch.description = updates.project_idea;
  if (updates.requested_redirect_uris !== undefined) patch.redirect_uris = updates.requested_redirect_uris;
  if (updates.project_website !== undefined) patch.homepage_url = updates.project_website;
  const { data, error } = await getSupabaseAdminClient().from("apps")
    .update(patch).eq("id", id).select(APP_REQUEST_COLUMNS).maybeSingle();
  if (error) {
    if (isUniqueViolation(error)) throw new DatabaseConflictError("An application with this ID already exists");
    throw error;
  }
  return data ? requestDTO(data) : null;
}

export async function deleteClientRequest(id: string) {
  const { error } = await getSupabaseAdminClient().from("apps").delete().eq("id", id);
  return !error;
}

export async function approveClientRequest(id: string, actorId: string) {
  const db = getSupabaseAdminClient();
  const { data: current, error: lookupError } = await db.from("apps")
    .select(APP_REQUEST_COLUMNS).eq("id", id).eq("status", "pending").maybeSingle();
  if (lookupError) throw lookupError;
  if (!current) throw new Error("Pending application not found");

  const clientSecret = generateAppSecret();
  const now = new Date().toISOString();
  const { data, error } = await db.from("apps").update({
    status: "active",
    client_type: "confidential",
    app_secret: hashAppSecret(clientSecret),
    secret_prefix: getAppSecretPrefix(clientSecret),
    updated_at: now,
  }).eq("id", id).eq("status", "pending").select(APP_REQUEST_COLUMNS).maybeSingle();
  if (error) {
    if (isUniqueViolation(error)) throw new DatabaseConflictError("Application approval conflicts with an existing record");
    throw error;
  }
  if (!data) throw new Error("Application was already reviewed");
  try {
    const { data: publicApps, error: appsError } = await db.from("apps")
      .select(APP_PUBLIC_COLUMNS).eq("status", "active").order("name", { ascending: true });
    if (!appsError && publicApps) await saveAppsSnapshot(publicApps.map((app) => toPublicApp(app)));
  } catch (error) {
    console.warn("Approved app snapshot sync failed:", error);
  }
  await logAudit({ actorId, appId: id, action: "app.approved", targetType: "app", targetId: id });
  return {
    client_id: id,
    clientSecret,
    secretPrefix: getAppSecretPrefix(clientSecret),
    record: requestDTO(data),
  };
}

export async function declineClientRequest(id: string, actorId: string) {
  const { data, error } = await getSupabaseAdminClient().from("apps")
    .update({ status: "rejected", updated_at: new Date().toISOString() })
    .eq("id", id).eq("status", "pending").select(APP_REQUEST_COLUMNS).maybeSingle();
  if (error) throw error;
  if (!data) throw new Error(`Pending application not found [${id}]`);
  await revokeOAuthRefreshTokens({ clientId: id });
  await logAudit({ actorId, appId: id, action: "app.rejected", targetType: "app", targetId: id });
  return requestDTO(data);
}

export async function checkUserClientStatus(userId: string, userEmail: string) {
  const { data: rootRoles, error: roleError } = await getSupabaseAdminClient()
    .from("iam_user_roles").select("role_id").eq("user_id", userId)
    .eq("role_id", "admin").is("app_id", null).limit(1);
  if (roleError) throw new Error("Cannot verify Root IAM role");
  const { records } = await getAllClientRequests();
  const userRequests = records.filter((record) =>
    record.user_id === userId || record.applicant_email.toLowerCase() === userEmail.toLowerCase());
  const approvedRequests = userRequests.filter((record) => record.status === "active");
  const pendingRequests = userRequests.filter((record) => record.status === "pending");
  const rejectedRequests = userRequests.filter((record) => record.status === "rejected");
  let approvedClientIds = approvedRequests.map((record) => record.id);
  const isSuperAdmin = Boolean(rootRoles?.length);
  if (isSuperAdmin) {
    const { data: apps } = await getSupabaseAdminClient().from("apps").select("id").eq("status", "active");
    approvedClientIds = (apps || []).map((app) => app.id);
  }
  return {
    isSuperAdmin,
    hasAccess: isSuperAdmin || approvedRequests.length > 0,
    approvedClientsCount: approvedClientIds.length,
    approvedClientIds,
    pendingRequests,
    rejectedRequests,
    approvedRequests,
  };
}

function requestDTO(row: Record<string, any>): ClientRequestRecord {
  return {
    id: row.id,
    user_id: row.owner_id || null,
    applicant_name: row.applicant_name || row.name || "",
    applicant_email: row.contact_email || "",
    project_name: row.name || "",
    project_idea: row.description || "",
    project_website: row.homepage_url || null,
    requested_redirect_uris: Array.isArray(row.redirect_uris) ? row.redirect_uris : [],
    status: row.status || "pending",
    created_at: row.created_at,
  };
}
