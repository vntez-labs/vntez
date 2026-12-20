import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv } from "@workspace/common/env";
import { SUPABASE_URL } from "./supabase-public";

export { SUPABASE_URL } from "./supabase-public";

/** Privileged server access must never degrade to anonymous access. */
export function getSupabaseAdminClient() {
  const key = requireEnv("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY);
  return createClient(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
