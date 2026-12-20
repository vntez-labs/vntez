import { createClient } from "@supabase/supabase-js";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

export const SUPABASE_URL = PUBLIC_CONFIG.supabase.url;
export const SUPABASE_PUBLISHABLE_KEY = PUBLIC_CONFIG.supabase.publishableKey;

// Public reads never receive service-role credentials or a user session.
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});
