"use client";


import { Input } from "@workspace/ui/components/input"
import React from "react";
import { IconX, IconShieldPlus } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button";
import { usePermissionsStore } from "../model/permissions-store";

export function CreateRoleModal() {
  const {
    isCreateRoleOpen,
    closeCreateRoleModal,
    newRoleName,
    newRoleDescription,
    setNewRoleName,
    setNewRoleDescription,
    handleCreateRole,
  } = usePermissionsStore();

  React.useEffect(() => {
    if (!isCreateRoleOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCreateRoleModal();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCreateRoleOpen, closeCreateRoleModal]);

  if (!isCreateRoleOpen) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) closeCreateRoleModal();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-fade-in"
    >
      <div className="w-full max-w-md rounded-2xl bg-card border border-border p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <div className="flex items-center gap-2">
            <IconShieldPlus className="h-5 w-5 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Create New Role</h3>
          </div>
          <button
            type="button"
            onClick={closeCreateRoleModal}
            className="text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <IconX className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Role Name *
            </label>
            <Input
              type="text"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="e.g. Accountant, Content Manager..."
              className="w-full h-9 rounded-xl border border-input bg-muted/50 px-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-foreground mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={newRoleDescription}
              onChange={(e) => setNewRoleDescription(e.target.value)}
              placeholder="Describe the permission scope of this role..."
              className="w-full rounded-xl border border-input bg-muted/50 p-3 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
          <Button variant="outline" size="sm" onClick={closeCreateRoleModal} className="rounded-xl cursor-pointer">
            Cancel
          </Button>
          <Button size="sm" onClick={handleCreateRole} className="rounded-xl cursor-pointer">
            Create & Configure Permissions
          </Button>
        </div>
      </div>
    </div>
  );
}
