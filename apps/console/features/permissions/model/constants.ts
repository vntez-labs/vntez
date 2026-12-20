import type { RoleDefinition } from "./types";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

export const IAM_API_URL = PUBLIC_CONFIG.urls.iamApi;

export const STANDARD_RESOURCES = [
  "apps",
  "users",
  "database",
  "blog",
  "storage",
  "telebot",
  "settings",
];

export const RESOURCE_DETAILS: Record<string, { label: string; description: string }> = {
  apps: {
    label: "Apps & OAuth",
    description: "Manage internal/third-party apps, issue Client ID & Secret, and configure Redirect URIs",
  },
  users: {
    label: "Users & Identity",
    description: "Manage user profiles, accounts, RBAC role assignments, and access control",
  },
  database: {
    label: "Postgres Database",
    description: "Manage data tables, schemas, execute SQL queries, and configure table permissions",
  },
  blog: {
    label: "Blog & Comments",
    description: "Manage technical articles, publish posts, and moderate comments",
  },
  storage: {
    label: "R2 Cloud Storage",
    description: "Manage Cloudflare R2 files, uploads, file listings, and secure download URLs",
  },
  telebot: {
    label: "TeleBot Telegram",
    description: "Configure webhooks, broadcast system notifications, and manage bot subscribers",
  },
  settings: {
    label: "System Settings",
    description: "Configure global environment variables, security settings, and console administration",
  },
};

export const STANDARD_ACTIONS = [
  "create",
  "read:self",
  "read:all",
  "update:self",
  "update:all",
  "delete:self",
  "delete:all",
];

export const ALL_PERMISSIONS = STANDARD_RESOURCES.flatMap((res) =>
  STANDARD_ACTIONS.map((act) => `${res}:${act}`)
);

export const ROOT_DEFAULT_ROLES: RoleDefinition[] = [
  {
    id: "admin",
    name: "Administrator (Super Admin)",
    description: "Full control over all resources across the VNTEZ ecosystem",
    app_id: null,
    is_system: true,
    permissions: ["*:*"],
  },
  {
    id: "developer",
    name: "Developer",
    description: "Create apps and storage objects; read and update apps, database, and storage; create and read TeleBot records; edit own profile",
    app_id: null,
    is_system: true,
    permissions: [],
  },
  {
    id: "operator",
    name: "Operator",
    description: "Manage Blog content, create and read TeleBot records, and view user accounts",
    app_id: null,
    is_system: true,
    permissions: [],
  },
  {
    id: "viewer",
    name: "Viewer",
    description: "Read apps and blog content, and view own user profile",
    app_id: null,
    is_system: true,
    permissions: [],
  },
];

export const INITIAL_ROLE_PERMISSIONS: Record<string, string[]> = {
  admin: ["*:*"],
  developer: [
    "apps:create",
    "apps:read:all",
    "apps:update:all",
    "database:read:all",
    "database:update:all",
    "storage:create",
    "storage:read:all",
    "storage:update:all",
    "telebot:create",
    "telebot:read:all",
    "users:read:self",
    "users:update:self",
    "blog:read:all",
  ],
  operator: [
    "apps:read:all",
    "blog:create",
    "blog:read:all",
    "blog:update:all",
    "blog:delete:all",
    "telebot:create",
    "telebot:read:all",
    "users:read:all",
  ],
  viewer: [
    "apps:read:all",
    "blog:read:all",
    "users:read:self",
  ],
};

export const DEFAULT_APP_ROLES: RoleDefinition[] = [
  { id: "admin", name: "App Admin", description: "Full administrative access to this app", app_id: null, is_system: true, permissions: [] },
  { id: "member", name: "App Member", description: "Standard user", app_id: null, is_system: true, permissions: [] },
  { id: "viewer", name: "App Viewer", description: "Read-only access to app resources", app_id: null, is_system: true, permissions: [] },
];

export function parseAppScopeConfig(app: any, appId: string) {
  const resources: string[] = app?.resources && app.resources.length > 0
    ? app.resources
    : ["users", "settings", "analytics", "storage"];

  const roles: RoleDefinition[] = app?.roles && app.roles.length > 0
    ? app.roles.map((r: any) => ({
        id: r.id,
        name: r.name,
        description: r.description || `Role for app ${appId}`,
        app_id: appId,
        is_system: Boolean(r.isSystem),
        permissions: [],
      }))
    : DEFAULT_APP_ROLES;

  const rawPerms = app?.rolePermissions || {};
  const permsMap: Record<string, Set<string>> = {};
  roles.forEach((r) => {
    permsMap[r.id] = new Set(rawPerms[r.id] || []);
  });

  return { resources, roles, permsMap };
}
