"use client";


import { Input } from "@workspace/ui/components/input"
import React, { useState, useMemo } from "react";
import { Search, ShieldAlert, X } from "lucide-react";
import { STANDARD_APP_ACTIONS } from "@/lib/apps-repository";
import { formatResourceName } from "./resource-display-utils";
import { AppPermissionTable } from "./app-permission-table";

interface PermissionsMatrixGridProps {
  appId: string;
  resources: string[];
  rolePerms: Set<string>;
  onTogglePerm: (resource: string, action: string) => void;
  onGrantAllForResource: (resource: string) => void;
  onRevokeAllForResource: (resource: string) => void;
  onGrantReadOnlyForResource: (resource: string) => void;
  onToggleColumnAction: (action: string) => void;
}

export function PermissionsMatrixGrid({
  appId,
  resources,
  rolePerms,
  onTogglePerm,
  onGrantAllForResource,
  onRevokeAllForResource,
  onGrantReadOnlyForResource,
  onToggleColumnAction,
}: PermissionsMatrixGridProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const activeCountForResource = (res: string) => {
    return STANDARD_APP_ACTIONS.filter((act) => {
      const key = `${appId}:${res}:${act}`;
      return rolePerms.has(key) || rolePerms.has(`${appId}:*:*`);
    }).length;
  };

  const activePermissionCount = useMemo(() => {
    let count = 0;
    resources.forEach((r) => {
      count += activeCountForResource(r);
    });
    return count;
  }, [resources, rolePerms, appId]);

  // Filter resources based on search query and status filter
  const filteredResources = useMemo(() => {
    return resources.filter((res) => {
      const formatted = formatResourceName(res).toLowerCase();
      const raw = res.toLowerCase();
      const matchesSearch =
        !searchQuery.trim() ||
        formatted.includes(searchQuery.toLowerCase()) ||
        raw.includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;

      const active = activeCountForResource(res);
      if (statusFilter === "active") return active > 0;
      if (statusFilter === "inactive") return active === 0;
      return true;
    });
  }, [resources, searchQuery, statusFilter, rolePerms, appId]);

  return (
    <div className="min-w-0">
      <div className="flex flex-col justify-between gap-3 pb-3 sm:flex-row sm:items-center">
        <p className="text-[13px] text-secondary-foreground tabular-nums">{activePermissionCount.toLocaleString()} granted permissions across {resources.length} resources</p>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
            <Input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources..."
              className="h-9 w-40 rounded-md border border-input bg-background pr-8 pl-9 text-[13px] text-foreground placeholder:text-muted-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-56"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-1 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                aria-label="Clear resource filter"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1" role="group" aria-label="Filter resources by permission state">
            <button
              type="button"
              aria-pressed={statusFilter === "all"}
              onClick={() => setStatusFilter("all")}
              className={`h-9 rounded-md px-2.5 text-[13px] font-medium transition-colors ${
                statusFilter === "all"
                  ? "bg-accent text-foreground"
                  : "text-secondary-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              All ({resources.length})
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "active"}
              onClick={() => setStatusFilter("active")}
              className={`h-9 rounded-md px-2.5 text-[13px] font-medium transition-colors ${
                statusFilter === "active"
                  ? "bg-accent text-foreground"
                  : "text-secondary-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              Granted
            </button>
            <button
              type="button"
              aria-pressed={statusFilter === "inactive"}
              onClick={() => setStatusFilter("inactive")}
              className={`h-9 rounded-md px-2.5 text-[13px] font-medium transition-colors ${
                statusFilter === "inactive"
                  ? "bg-accent text-foreground"
                  : "text-secondary-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              Unassigned
            </button>
          </div>
        </div>
      </div>

      <AppPermissionTable
        appId={appId}
        resources={filteredResources}
        actions={STANDARD_APP_ACTIONS}
        rolePerms={rolePerms}
        onTogglePerm={onTogglePerm}
        onGrantAllForResource={onGrantAllForResource}
        onRevokeAllForResource={onRevokeAllForResource}
        onGrantReadOnlyForResource={onGrantReadOnlyForResource}
        onToggleColumnAction={onToggleColumnAction}
        emptyState={<div className="flex flex-col items-center justify-center gap-2 py-12 text-sm text-secondary-foreground"><ShieldAlert className="size-8" aria-hidden="true" /><span>No resources match the current filter</span></div>}
      />
    </div>
  );
}
