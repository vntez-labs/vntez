"use client"

import { IconCircleX, IconEye, IconListCheck as IconChecks, IconPlus } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import type { AppRole } from "@workspace/ui/lib/content-types"

interface PermissionsToolbarProps {
  appId: string
  roles: AppRole[]
  currentRole: AppRole
  rolePerms: Record<string, string[]>
  onSelectRole: (roleId: string) => void
  onOpenCreateRole: () => void
  onGrantAll: () => void
  onGrantReadOnly: () => void
  onRevokeAll: () => void
}

export function PermissionsToolbar({
  roles,
  currentRole,
  rolePerms,
  onSelectRole,
  onOpenCreateRole,
  onGrantAll,
  onGrantReadOnly,
  onRevokeAll,
}: PermissionsToolbarProps) {
  const activeCount = (rolePerms[currentRole.id] || []).length

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Application roles">
          {roles.map((r) => {
            const isSelected = r.id === currentRole.id
            const count = (rolePerms[r.id] || []).length
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectRole(r.id)}
                className={`inline-flex h-8.5 cursor-pointer items-center gap-2 rounded-lg px-3 text-xs font-medium transition-colors ${
                  isSelected
                    ? "!bg-primary font-semibold !text-white shadow-xs"
                    : "bg-[#f1f5f9] text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.1]"
                }`}
              >
                <span>{r.name}</span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] tabular-nums ${
                    isSelected
                      ? "bg-white/25 text-white"
                      : "bg-white text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        <Button
          type="button"
          size="sm"
          onClick={onOpenCreateRole}
          className="h-8.5 shrink-0 cursor-pointer gap-1.5 !border-0 px-3 text-xs font-semibold"
        >
          <IconPlus className="size-3.5" aria-hidden="true" />
          New Role
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          <strong className="font-semibold text-foreground">{currentRole.name}</strong> · {activeCount}{" "}
          {activeCount === 1 ? "permission" : "permissions"}
        </span>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onGrantAll}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground"
          >
            <IconChecks className="size-3.5 text-primary" aria-hidden="true" />
            Grant All
          </button>
          <button
            type="button"
            onClick={onGrantReadOnly}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border/80 bg-background px-2.5 text-xs font-medium text-secondary-foreground transition-colors hover:border-sky-500/40 hover:bg-sky-500/5 hover:text-foreground"
          >
            <IconEye className="size-3.5 text-sky-600" aria-hidden="true" />
            Read Only
          </button>
          <button
            type="button"
            onClick={onRevokeAll}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-destructive/20 bg-red-50/70 px-2.5 text-xs font-medium text-destructive transition-colors hover:border-destructive/40 hover:bg-red-100/80 dark:bg-destructive/10 dark:hover:bg-destructive/20"
          >
            <IconCircleX className="size-3.5" aria-hidden="true" />
            Revoke All
          </button>
        </div>
      </div>
    </div>
  )
}
