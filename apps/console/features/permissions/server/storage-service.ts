import "server-only";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { DatabaseConflictError, isUniqueViolation } from "../../database/model/errors";
import {
  STANDARD_RESOURCES,
  STANDARD_ACTIONS,
  ROOT_DEFAULT_ROLES,
} from "@/features/permissions/model/constants";
import type { RoleDefinition } from "@/features/permissions/model/types";

export interface StoredPermissionsMatrix {
  resources: string[];
  actions: string[];
  roles: RoleDefinition[];
  rolePermissions: Record<string, string[]>;
  updatedAt: string;
}

export function getDefaultPermissionsMatrix(): StoredPermissionsMatrix {
  return {
    resources: [...STANDARD_RESOURCES],
    actions: [...STANDARD_ACTIONS],
    roles: [...ROOT_DEFAULT_ROLES],
    rolePermissions: Object.fromEntries(ROOT_DEFAULT_ROLES.map((role) => [role.id, role.permissions || []])),
    updatedAt: new Date().toISOString(),
  };
}

function splitPermission(permission: string) {
  const separator = permission.indexOf(":");
  return separator < 0
    ? { resource: permission, action: "" }
    : { resource: permission.slice(0, separator), action: permission.slice(separator + 1) };
}

export async function fetchRootPermissionsMatrix(): Promise<StoredPermissionsMatrix> {
  const supabase = getSupabaseAdminClient();
  const { data: roleRows, error: rolesError } = await supabase
    .from("iam_roles")
    .select("id, app_id, name, description")
    .is("app_id", null)
    .order("name", { ascending: true });
  if (rolesError) throw rolesError;
  if (!roleRows?.length) return getDefaultPermissionsMatrix();

  const roleIds = roleRows.map((role) => role.id);
  const { data: permissionRows, error: permissionError } = await supabase
    .from("iam_role_permissions")
    .select("role_id, permission")
    .in("role_id", roleIds);
  if (permissionError) throw permissionError;

  const permissionMap: Record<string, string[]> = Object.fromEntries(roleIds.map((id) => [id, []]));
  for (const row of permissionRows || []) permissionMap[row.role_id]?.push(row.permission);
  const systemIds = new Set(ROOT_DEFAULT_ROLES.map((role) => role.id));
  const roles: RoleDefinition[] = roleRows.map((role) => ({
    id: role.id,
    name: role.name,
    description: role.description || "",
    app_id: null,
    is_system: systemIds.has(role.id),
    permissions: permissionMap[role.id] || [],
  }));
  const permissions = Object.values(permissionMap).flat();
  const resources = new Set(STANDARD_RESOURCES);
  const actions = new Set(STANDARD_ACTIONS);
  for (const permission of permissions) {
    if (permission === "*:*" || permission === "*") continue;
    const parts = splitPermission(permission);
    if (parts.resource) resources.add(parts.resource);
    if (parts.action) actions.add(parts.action);
  }

  return {
    resources: [...resources],
    actions: [...actions],
    roles,
    rolePermissions: permissionMap,
    updatedAt: new Date().toISOString(),
  };
}

export async function saveRootPermissionsMatrix(
  data: Partial<StoredPermissionsMatrix>
): Promise<StoredPermissionsMatrix> {
  const current = await fetchRootPermissionsMatrix();
  const roles = data.roles || current.roles;
  const rolePermissions = data.rolePermissions || current.rolePermissions;
  const supabase = getSupabaseAdminClient();
  const roleRows = roles.map((role) => ({
    id: role.id,
    app_id: null,
    name: role.name.trim(),
    description: role.description?.trim() || null,
    updated_at: new Date().toISOString(),
  }));

  const { error: roleError } = await supabase.from("iam_roles").upsert(roleRows, { onConflict: "id" });
  if (roleError) {
    if (isUniqueViolation(roleError)) throw new DatabaseConflictError("A role with this name already exists");
    throw roleError;
  }

  const roleIds = roles.map((role) => role.id);
  if (roleIds.length) {
    const { error: deleteError } = await supabase.from("iam_role_permissions").delete().in("role_id", roleIds);
    if (deleteError) throw deleteError;
  }
  const permissionRows = roles.flatMap((role) =>
    [...new Set(rolePermissions[role.id] || role.permissions || [])].map((permission) => ({
      role_id: role.id,
      permission,
    }))
  );
  if (permissionRows.length) {
    const { error } = await supabase.from("iam_role_permissions").upsert(permissionRows, {
      onConflict: "role_id,permission",
    });
    if (error) {
      if (isUniqueViolation(error)) throw new DatabaseConflictError("Duplicate role permission");
      throw error;
    }
  }

  const permissions = permissionRows.map((row) => row.permission);
  const resources = new Set([...(data.resources || current.resources)]);
  const actions = new Set([...(data.actions || current.actions)]);
  for (const permission of permissions) {
    if (permission === "*:*" || permission === "*") continue;
    const parts = splitPermission(permission);
    if (parts.resource) resources.add(parts.resource);
    if (parts.action) actions.add(parts.action);
  }

  return {
    resources: [...resources],
    actions: [...actions],
    roles: roles.map((role) => ({ ...role, permissions: rolePermissions[role.id] || [] })),
    rolePermissions,
    updatedAt: new Date().toISOString(),
  };
}
