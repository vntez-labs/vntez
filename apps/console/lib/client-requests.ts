import { supabase } from "./supabase-public";
import crypto from "crypto";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { ClientRequestRecord } from "./client-requests-types";

export * from "./client-requests-types";

// 1. Get all client requests from Supabase
export async function getAllClientRequests(): Promise<{
  records: ClientRequestRecord[];
  isUsingSupabase: boolean;
}> {
  try {
    const supabaseClient = getSupabaseAdminClient();
    const { data, error } = await supabaseClient.from("app_requests")
      .select("id,app_name,team_email,redirect_uris,url,status,created_at")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      return {
        records: data.map(requestDTO),
        isUsingSupabase: true,
      };
    }
  } catch (err) {
    console.error("Failed to query client requests from Supabase:", err);
  }

  return {
    records: [],
    isUsingSupabase: false,
  };
}

// 2. Create new client request
export async function createClientRequest(
  input: Omit<ClientRequestRecord, "id" | "status" | "admin_notes" | "approved_client_id" | "created_at" | "updated_at">
): Promise<ClientRequestRecord> {
  const row = { id: crypto.randomUUID(), app_name: input.project_name.trim(),
    team_email: input.applicant_email.trim().toLowerCase(), redirect_uris: input.requested_redirect_uris || [],
    url: input.project_website?.trim() || null };
  // No representation request: public INSERT grants do not imply SELECT permission.
  const { error } = await supabase.from("app_requests").insert(row);
  if (error) throw new Error("Application request save failed");
  return requestDTO({ ...row, status: "pending", created_at: new Date().toISOString() });
}

export async function updateClientRequest(id: string, updates: Partial<ClientRequestRecord>): Promise<ClientRequestRecord | null> {
  if (updates.status === "approved" || updates.approved_client_id) throw new Error("Automated approval is temporarily unavailable");
  const patch: Record<string, unknown> = {};
  if (updates.status) patch.status = updates.status;
  if (updates.project_name !== undefined) patch.app_name = updates.project_name;
  if (updates.applicant_email !== undefined) patch.team_email = updates.applicant_email;
  if (updates.requested_redirect_uris !== undefined) patch.redirect_uris = updates.requested_redirect_uris;
  if (updates.project_website !== undefined) patch.url = updates.project_website;
  const { data, error } = await getSupabaseAdminClient().from("app_requests").update(patch).eq("id", id)
    .select("id,app_name,team_email,redirect_uris,url,status,created_at").single();
  return error || !data ? null : requestDTO(data);
}

// 4. Delete client request
export async function deleteClientRequest(id: string): Promise<boolean> {
  const supabaseClient = getSupabaseAdminClient();
  const { error } = await supabaseClient
    .from("app_requests")
    .delete()
    .eq("id", id);

  return !error;
}

// 5. Approve Client Request -> Creates real client in Supabase oauth_clients!
export async function approveClientRequest(
  id: string,
  adminNotes?: string
): Promise<{ success: boolean; client_id: string; record: ClientRequestRecord }> {
  throw new Error("Automated approval is temporarily unavailable");
}

// 6. Decline Client Request
export async function declineClientRequest(
  id: string,
  reason: string
): Promise<ClientRequestRecord> {
  const updated = await updateClientRequest(id, {
    status: "rejected",
    admin_notes: reason,
  });

  if (!updated) {
    throw new Error(`Không thể từ chối yêu cầu [${id}]`);
  }

  return updated;
}

// 7. Check user client access status
export async function checkUserClientStatus(
  userId: string,
  userEmail: string
): Promise<{
  isSuperAdmin: boolean;
  hasAccess: boolean;
  approvedClientsCount: number;
  approvedClientIds: string[];
  pendingRequests: ClientRequestRecord[];
  rejectedRequests: ClientRequestRecord[];
  approvedRequests: ClientRequestRecord[];
}> {
  const { data: rootRoles, error: roleError } = await getSupabaseAdminClient()
    .from("iam_user_roles").select("role_id").eq("user_id", userId)
    .eq("role_id", "admin").is("app_id", null).limit(1);
  if (roleError) throw new Error("Cannot verify Root IAM role");
  const isSuperAdmin = rootRoles.length > 0;
  const { records } = await getAllClientRequests();
  const userRequests = records.filter(
    (r) => (r.user_id && r.user_id === userId) || r.applicant_email.toLowerCase() === userEmail.toLowerCase()
  );

  const approvedRequests = userRequests.filter((r) => r.status === "approved");
  const pendingRequests = userRequests.filter((r) => r.status === "pending");
  const rejectedRequests = userRequests.filter((r) => r.status === "rejected");

  let approvedClientIds: string[] = approvedRequests.map((r) => r.approved_client_id).filter(Boolean) as string[];

  try {
    const supabaseClient = getSupabaseAdminClient();
    const { data: clients } = await supabaseClient.from("apps").select("id");
    if (clients && clients.length > 0 && isSuperAdmin) {
      approvedClientIds = clients.map((c) => c.id);
    }
  } catch {
    // Ignore
  }

  const hasApprovedClient = approvedRequests.length > 0 || (isSuperAdmin && approvedClientIds.length > 0);

  return {
    isSuperAdmin,
    hasAccess: isSuperAdmin || hasApprovedClient,
    approvedClientsCount: approvedClientIds.length,
    approvedClientIds,
    pendingRequests,
    rejectedRequests,
    approvedRequests,
  };
}

function requestDTO(row: Record<string, any>): ClientRequestRecord {
  return { id: row.id, user_id: null, applicant_name: row.app_name, applicant_email: row.team_email,
    applicant_phone: null, identity_proof: null, project_name: row.app_name, project_idea: "",
    project_website: row.url, requested_redirect_uris: row.redirect_uris || [], deal_type: "individual",
    status: row.status, admin_notes: null, approved_client_id: null,
    created_at: row.created_at, updated_at: row.created_at };
}
