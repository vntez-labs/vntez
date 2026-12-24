"use client";

import React, { useState } from "react";
import { useAppWorkspaceStore } from "../../model/app-workspace-store";
import {
  STANDARD_APP_RESOURCES,
  STANDARD_APP_ACTIONS,
  DEFAULT_APP_ROLES,
} from "@/features/apps/server/repository";
import { PermissionsToolbar } from "./permissions/permissions-toolbar";
import { PermissionsMatrixGrid } from "./permissions/permissions-matrix-grid";
import { CreateAppRoleModal } from "./create-app-role-modal";
import type { AppRole } from "@workspace/ui/lib/content-types";

export function PermissionsTab() {
  const { app, updateApp } = useAppWorkspaceStore();
  const [selectedRoleId, setSelectedRoleId] = useState("admin");
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!app) return null;

  const roles: AppRole[] = app.roles && app.roles.length > 0 ? app.roles : DEFAULT_APP_ROLES;
  const resources: string[] = app.resources && app.resources.length > 0 ? app.resources : STANDARD_APP_RESOURCES;
  const rolePerms = app.rolePermissions || {};

  const fallbackRole: AppRole = {
    id: "admin",
    name: "Admin",
    description: "Full administrative access to app resources",
    isSystem: true,
  };
  const currentRole = roles.find((r) => r.id === selectedRoleId) || roles[0] || fallbackRole;
  const activePermsForRole = new Set(rolePerms[currentRole.id] || []);

  const handleTogglePerm = (resource: string, action: string) => {
    const key = `${resource}:${action}`;
    const nextSet = new Set(activePermsForRole);
    if (nextSet.has(key)) {
      nextSet.delete(key);
    } else {
      nextSet.add(key);
    }

    const updated = {
      ...rolePerms,
      [currentRole.id]: Array.from(nextSet),
    };
    updateApp({ rolePermissions: updated });
  };

  const handleGrantAllForResource = (res: string) => {
    const nextSet = new Set(activePermsForRole);
    (res === "analytics" ? ["read", "write"] : STANDARD_APP_ACTIONS).forEach((act) => nextSet.add(`${res}:${act}`));
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleRevokeAllForResource = (res: string) => {
    const nextSet = new Set(activePermsForRole);
    (res === "analytics" ? ["read", "write"] : STANDARD_APP_ACTIONS).forEach((act) => nextSet.delete(`${res}:${act}`));
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleGrantReadOnlyForResource = (res: string) => {
    const nextSet = new Set(activePermsForRole);
    if (res === "analytics") {
      nextSet.add("analytics:read");
    } else {
      nextSet.add(`${res}:read:self`);
      nextSet.add(`${res}:read:all`);
    }
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleToggleColumnAction = (act: string) => {
    const nextSet = new Set(activePermsForRole);
    const targetResources = act === "read" || act === "write"
      ? resources.filter((resource) => resource === "analytics")
      : resources.filter((resource) => resource !== "analytics");
    const allActiveForColumn = targetResources.length > 0 && targetResources.every((r) => nextSet.has(`${r}:${act}`));
    targetResources.forEach((r) => {
      const key = `${r}:${act}`;
      if (allActiveForColumn) {
        nextSet.delete(key);
      } else {
        nextSet.add(key);
      }
    });
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleGrantAllRole = () => {
    const nextSet = new Set<string>();
    resources.forEach((r) => {
      (r === "analytics" ? ["read", "write"] : STANDARD_APP_ACTIONS).forEach((a) => nextSet.add(`${r}:${a}`));
    });
    if (app.id === "vntez" && currentRole.id === "admin") nextSet.add("analytics:admin");
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleRevokeAllRole = () => {
    const activeCount = (rolePerms[currentRole.id] || []).length;
    if (activeCount === 0) return;
    if (!window.confirm(`Revoke all ${activeCount} permissions for role "${currentRole.name}"?`)) {
      return;
    }
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: [] } });
  };

  const handleGrantReadOnly = () => {
    const nextSet = new Set<string>();
    resources.forEach((r) => {
      if (r === "analytics") {
        nextSet.add("analytics:read");
      } else {
        nextSet.add(`${r}:read:self`);
        nextSet.add(`${r}:read:all`);
      }
    });
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleAddRole = (newRole: AppRole) => {
    const updatedRoles = [...roles, newRole];
    const defaultResource = resources[0] || "users";
    const updatedPerms = { ...rolePerms, [newRole.id]: [`${defaultResource}:read:self`] };
    updateApp({ roles: updatedRoles, rolePermissions: updatedPerms });
    setSelectedRoleId(newRole.id);
  };

  return (
    <div className="space-y-6 min-w-0">
      <PermissionsToolbar
        appId={app.id}
        roles={roles}
        currentRole={currentRole}
        rolePerms={rolePerms}
        onSelectRole={setSelectedRoleId}
        onOpenCreateRole={() => setIsModalOpen(true)}
        onGrantAll={handleGrantAllRole}
        onGrantReadOnly={handleGrantReadOnly}
        onRevokeAll={handleRevokeAllRole}
      />

      <PermissionsMatrixGrid
        appId={app.id}
        resources={resources}
        rolePerms={activePermsForRole}
        onTogglePerm={handleTogglePerm}
        onGrantAllForResource={handleGrantAllForResource}
        onRevokeAllForResource={handleRevokeAllForResource}
        onGrantReadOnlyForResource={handleGrantReadOnlyForResource}
        onToggleColumnAction={handleToggleColumnAction}
      />

      <CreateAppRoleModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddRole={handleAddRole}
      />

    </div>
  );
}
