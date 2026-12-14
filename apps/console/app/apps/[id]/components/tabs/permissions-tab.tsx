"use client";

import React, { useState } from "react";
import { useAppWorkspaceStore } from "../../app-workspace-store";
import {
  STANDARD_APP_RESOURCES,
  STANDARD_APP_ACTIONS,
  DEFAULT_APP_ROLES,
} from "@/lib/apps-repository";
import { PermissionsToolbar } from "./permissions/permissions-toolbar";
import { PermissionsMatrixGrid } from "./permissions/permissions-matrix-grid";
import { CreateAppRoleModal } from "./create-app-role-modal";
import { CreateAppResourceModal } from "./create-app-resource-modal";
import type { AppRole } from "@workspace/ui/lib/content-types";

export function PermissionsTab() {
  const { app, updateApp } = useAppWorkspaceStore();
  const [selectedRoleId, setSelectedRoleId] = useState("admin");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isResourceModalOpen, setIsResourceModalOpen] = useState(false);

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
    const key = `${app.id}:${resource}:${action}`;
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
    STANDARD_APP_ACTIONS.forEach((act) => nextSet.add(`${app.id}:${res}:${act}`));
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleRevokeAllForResource = (res: string) => {
    const nextSet = new Set(activePermsForRole);
    STANDARD_APP_ACTIONS.forEach((act) => nextSet.delete(`${app.id}:${res}:${act}`));
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleGrantReadOnlyForResource = (res: string) => {
    const nextSet = new Set(activePermsForRole);
    nextSet.add(`${app.id}:${res}:read:self`);
    nextSet.add(`${app.id}:${res}:read:all`);
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleToggleColumnAction = (act: string) => {
    const nextSet = new Set(activePermsForRole);
    const allActiveForColumn = resources.every((r) => nextSet.has(`${app.id}:${r}:${act}`));
    resources.forEach((r) => {
      const key = `${app.id}:${r}:${act}`;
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
      STANDARD_APP_ACTIONS.forEach((a) => nextSet.add(`${app.id}:${r}:${a}`));
    });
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
      nextSet.add(`${app.id}:${r}:read:self`);
      nextSet.add(`${app.id}:${r}:read:all`);
    });
    updateApp({ rolePermissions: { ...rolePerms, [currentRole.id]: Array.from(nextSet) } });
  };

  const handleAddRole = (newRole: AppRole) => {
    const updatedRoles = [...roles, newRole];
    const defaultResource = resources[0] || "users";
    const updatedPerms = { ...rolePerms, [newRole.id]: [`${app.id}:${defaultResource}:read:self`] };
    updateApp({ roles: updatedRoles, rolePermissions: updatedPerms });
    setSelectedRoleId(newRole.id);
  };

  const handleAddResource = (newRes: string) => {
    if (!resources.includes(newRes)) {
      updateApp({ resources: [...resources, newRes] });
    }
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
        onOpenCreateResource={() => setIsResourceModalOpen(true)}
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

      <CreateAppResourceModal
        isOpen={isResourceModalOpen}
        onClose={() => setIsResourceModalOpen(false)}
        onAddResource={handleAddResource}
      />
    </div>
  );
}
