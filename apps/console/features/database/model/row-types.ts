export type AppDatabaseStatus = "pending" | "active" | "inactive" | "rejected" | "draft";

export interface AppDatabaseRow {
  id: string;
  name: string;
  description: string;
  homepage_url: string | null;
  category: string | null;
  release_date: string | null;
  avatar_url: string | null;
  owner_id: string | null;
  contact_email: string | null;
  secret_prefix: string | null;
  app_secret: string | null;
  client_type: "public" | "confidential" | null;
  is_internal: boolean;
  redirect_uris: string[];
  status: AppDatabaseStatus;
  created_at: string;
  updated_at: string;
}

export interface AppLegalDocumentRow {
  id: string;
  app_id: string;
  slug: string;
  title: string;
  version: string;
  /** PostgreSQL date serialized as YYYY-MM-DD. */
  effective_date: string;
  content: string;
  updated_at: string;
}

export interface AppDocPageRow {
  id: string;
  app_id: string;
  slug: string;
  title: string;
  category: string | null;
  order_index: number;
  content: string;
  updated_at: string;
}

export interface AppRemoteConfigRow {
  app_id: string;
  config: Record<string, unknown>;
  is_enabled: boolean;
  updated_at: string;
}

export interface IamRoleRow {
  id: string;
  app_id: string | null;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface IamRolePermissionRow {
  role_id: string;
  permission: string;
  created_at: string;
}

export interface IamUserRoleRow {
  user_id: string;
  role_id: string;
  app_id: string | null;
  created_at: string;
}

export interface BlogCommentRow {
  id: string;
  post_slug: string;
  user_id: string | null;
  status: "approved" | "pending" | "rejected";
  parent_id: string | null;
  reply_to_author: string | null;
  author: string;
  avatar: string | null;
  content: string;
  likes_count: number;
  created_at: string;
}

export interface OAuthConsentRow {
  id: string;
  user_id: string;
  client_id: string;
  scope: string;
  granted_at: string;
  updated_at: string;
}

export interface OAuthRefreshTokenRow {
  id: string;
  token_hash: string;
  client_id: string;
  user_id: string;
  scope: string;
  expires_at: string;
  revoked: boolean;
  created_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  app_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  changes: Record<string, unknown> | null;
  created_at: string;
}

export interface AppSubmissionInput {
  name: string;
  description: string;
  contact_email: string;
  homepage_url: string | null;
  redirect_uris: string[];
}

export type AppSubmissionStatus = Extract<AppDatabaseStatus, "pending" | "active" | "rejected">;
