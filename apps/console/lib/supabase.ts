import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./supabase-public";

export { SUPABASE_URL } from "./supabase-public";

/** Privileged server access must never degrade to anonymous access. */
export function getSupabaseAdminClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!key) throw new Error("Server Supabase service-role configuration is missing");
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const getSupabaseClient = getSupabaseAdminClient;
