import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { getSupabaseAdminClient } from "@/lib/supabase";
import type { OAuthRefreshTokenRow } from "@/features/database/model/row-types";

function scopes(value: string) {
  return new Set(value.split(/\s+/).map((scope) => scope.trim()).filter(Boolean));
}

function covers(granted: string, requested: string) {
  const grantedScopes = scopes(granted);
  return [...scopes(requested)].every((scope) => grantedScopes.has(scope));
}

export async function hasOAuthConsent(userId: string, clientId: string, requestedScope: string) {
  const { data, error } = await getSupabaseAdminClient()
    .from("oauth_consents")
    .select("id,user_id,client_id,scope,granted_at,updated_at")
    .eq("user_id", userId)
    .eq("client_id", clientId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data && covers(data.scope, requestedScope));
}

export async function grantOAuthConsent(userId: string, clientId: string, requestedScope: string) {
  const db = getSupabaseAdminClient();
  const { data: existing, error: lookupError } = await db
    .from("oauth_consents")
    .select("id,scope,granted_at")
    .eq("user_id", userId)
    .eq("client_id", clientId)
    .maybeSingle();
  if (lookupError) throw lookupError;

  const grantedScope = [...new Set([...scopes(existing?.scope || ""), ...scopes(requestedScope)])].join(" ");
  const now = new Date().toISOString();
  const result = existing
    ? await db.from("oauth_consents").update({ scope: grantedScope, updated_at: now }).eq("id", existing.id)
    : await db.from("oauth_consents").insert({
        user_id: userId,
        client_id: clientId,
        scope: grantedScope,
        granted_at: now,
        updated_at: now,
      });
  if (result.error) {
    if (result.error.code !== "23505") throw result.error;
    const retry = await db.from("oauth_consents").update({ scope: grantedScope, updated_at: now })
      .eq("user_id", userId).eq("client_id", clientId);
    if (retry.error) throw retry.error;
  }
}

export function hashRefreshToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueOAuthRefreshToken(input: {
  clientId: string;
  userId: string;
  scope: string;
  expiresAt: string;
}) {
  const token = randomBytes(48).toString("base64url");
  const { error } = await getSupabaseAdminClient().from("oauth_refresh_tokens").insert({
    token_hash: hashRefreshToken(token),
    client_id: input.clientId,
    user_id: input.userId,
    scope: input.scope,
    expires_at: input.expiresAt,
    revoked: false,
  });
  if (error) throw error;
  return token;
}

export async function validateOAuthRefreshToken(token: string): Promise<OAuthRefreshTokenRow | null> {
  const { data, error } = await getSupabaseAdminClient().from("oauth_refresh_tokens")
    .select("id,token_hash,client_id,user_id,scope,expires_at,revoked,created_at")
    .eq("token_hash", hashRefreshToken(token))
    .eq("revoked", false)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error) throw error;
  return data as OAuthRefreshTokenRow | null;
}

export async function rotateOAuthRefreshToken(token: string, expiresAt: string) {
  const db = getSupabaseAdminClient();
  const current = await validateOAuthRefreshToken(token);
  if (!current) return null;
  const { data, error } = await db.from("oauth_refresh_tokens")
    .update({ revoked: true })
    .eq("id", current.id).eq("revoked", false).gt("expires_at", new Date().toISOString())
    .select("id").maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const nextToken = await issueOAuthRefreshToken({
    clientId: current.client_id,
    userId: current.user_id,
    scope: current.scope,
    expiresAt,
  });
  return { token: nextToken, session: current };
}

export async function revokeOAuthRefreshTokens(filters: { clientId?: string; userId?: string }) {
  const db = getSupabaseAdminClient();
  let query = db.from("oauth_refresh_tokens").update({ revoked: true }).eq("revoked", false);
  if (filters.clientId) query = query.eq("client_id", filters.clientId);
  if (filters.userId) query = query.eq("user_id", filters.userId);
  if (!filters.clientId && !filters.userId) throw new Error("A clientId or userId is required to revoke OAuth sessions");
  const { error } = await query;
  if (error) throw error;
}

export async function revokeOAuthConsent(userId: string, clientId: string) {
  const { error } = await getSupabaseAdminClient().from("oauth_consents")
    .delete().eq("user_id", userId).eq("client_id", clientId);
  if (error) throw error;
}

export async function deleteOAuthConsentsForClient(clientId: string) {
  const { error } = await getSupabaseAdminClient().from("oauth_consents")
    .delete().eq("client_id", clientId);
  if (error) throw error;
}
