import "server-only"
import { getSupabaseAdminClient } from "@/lib/supabase"

export interface AuditLogInput {
  actorId?: string | null
  appId?: string | null
  action: string
  targetType?: string | null
  targetId?: string | null
  changes?: Record<string, unknown>
}

export async function logAudit(entry: AuditLogInput): Promise<void> {
  try {
    const admin = getSupabaseAdminClient()
    const { error } = await admin.from("audit_logs").insert({
      actor_id: entry.actorId ?? null,
      app_id: entry.appId ?? null,
      action: entry.action,
      target_type: entry.targetType ?? null,
      target_id: entry.targetId ?? null,
      changes: entry.changes ?? {},
    })
    if (error) throw error
  } catch (err) {
    console.warn("[audit_logs] Failed to record audit log:", err)
  }
}

export const recordAuditLog = logAudit;
