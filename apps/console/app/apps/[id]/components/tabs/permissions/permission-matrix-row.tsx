"use client";

import React, { useState } from "react";
import { Check, Plus, CheckCheck, X, Copy, Eye } from "lucide-react";
import {
  formatResourceName,
  getResourceIcon,
  getActionTheme,
} from "./resource-display-utils";

interface PermissionMatrixRowProps {
  appId: string;
  resource: string;
  actions: string[];
  rolePerms: Set<string>;
  onTogglePerm: (resource: string, action: string) => void;
  onGrantAllForResource: (resource: string) => void;
  onRevokeAllForResource: (resource: string) => void;
  onGrantReadOnlyForResource: (resource: string) => void;
}

export function PermissionMatrixRow({
  appId,
  resource,
  actions,
  rolePerms,
  onTogglePerm,
  onGrantAllForResource,
  onRevokeAllForResource,
  onGrantReadOnlyForResource,
}: PermissionMatrixRowProps) {
  const [copiedUrn, setCopiedUrn] = useState(false);

  const hasPerm = (act: string) => {
    const key = `${appId}:${resource}:${act}`;
    return rolePerms.has(key) || rolePerms.has(`${appId}:*:*`);
  };

  const activeCount = actions.filter((a) => hasPerm(a)).length;
  const isAllActive = actions.length > 0 && activeCount === actions.length;
  const urn = `${appId}:${resource}:*`;

  const copyUrn = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(urn);
    setCopiedUrn(true);
    setTimeout(() => setCopiedUrn(false), 2000);
  };

  return (
    <tr className="group/row hover:bg-muted/30 transition-colors">
      {/* 1. Resource Identity Column */}
      <td className="sticky left-0 z-10 bg-card group-hover/row:bg-muted/30 border-r border-border/40 py-2.5 px-4 min-w-[210px] transition-colors">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted/60 border border-border/80 shrink-0 group-hover/row:border-primary/40 group-hover/row:bg-primary/5 transition-all">
            {getResourceIcon(resource)}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground text-xs">
                {formatResourceName(resource)}
              </span>
              <span
                className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded-full font-semibold ${
                  isAllActive
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : activeCount > 0
                    ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {activeCount}/{actions.length}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-mono text-muted-foreground mt-0.5">
              <span className="truncate max-w-[160px] select-all">{urn}</span>
              <button
                type="button"
                onClick={copyUrn}
                className="opacity-0 group-hover/row:opacity-100 hover:text-foreground transition-opacity cursor-pointer p-0.5"
                title="Copy URN"
              >
                {copiedUrn ? (
                  <Check className="h-3 w-3 text-emerald-500" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            </div>
          </div>
        </div>
      </td>

      {/* 2. Action Matrix Cells */}
      {actions.map((act) => {
        const checked = hasPerm(act);
        const theme = getActionTheme(act);
        const permKey = `${appId}:${resource}:${act}`;

        return (
          <td key={act} className="py-2 px-1.5 text-center">
            <button
              type="button"
              role="checkbox"
              aria-checked={checked}
              onClick={() => onTogglePerm(resource, act)}
              className={`group/btn relative inline-flex size-6 items-center justify-center rounded-md transition-colors cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                checked
                  ? theme.activeClass
                  : "bg-muted/40 hover:bg-muted text-transparent hover:text-muted-foreground border border-border/70 hover:border-primary/40"
              }`}
              title={`${checked ? "Revoke" : "Grant"}: ${permKey}`}
              aria-label={`Toggle permission ${permKey}`}
            >
              {checked ? (
                <Check className="h-3.5 w-3.5 stroke-[2.5] text-white" />
              ) : (
                <Plus className="h-3 w-3 stroke-[2] opacity-0 group-hover/btn:opacity-100 transition-opacity" />
              )}
            </button>
          </td>
        );
      })}

      {/* 3. Row Quick Actions */}
      <td className="py-2.5 px-3 text-center min-w-[120px]">
        <div className="inline-flex items-center gap-1.5 justify-center">
          {isAllActive ? (
            <button
              type="button"
              onClick={() => onRevokeAllForResource(resource)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-rose-500 hover:bg-rose-500/10 border border-rose-500/20 transition-all cursor-pointer shadow-2xs"
              title="Revoke all permissions for this resource"
            >
              <X className="h-3 w-3" />
              <span>Clear</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onGrantAllForResource(resource)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-muted/80 hover:bg-primary/10 hover:text-primary text-foreground border border-border/60 hover:border-primary/30 transition-all cursor-pointer shadow-2xs"
                title="Grant all permissions for this resource"
              >
                <CheckCheck className="h-3 w-3 text-primary" />
                <span>Select All</span>
              </button>
              <button
                type="button"
                onClick={() => onGrantReadOnlyForResource(resource)}
                className="p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                title="Grant read-only permissions (Read Self & Read All)"
              >
                <Eye className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
