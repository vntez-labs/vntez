import { createColumnHelper, tableFeatures } from "@tanstack/react-table"
import { PermissionCheckbox } from "@workspace/ui/components/permission-checkbox"

export type PermissionRow = { resource: string }

export const matrixFeatures = tableFeatures({})
const matrixColumn = createColumnHelper<typeof matrixFeatures, PermissionRow>()

const GROUP_DOT_CLASS: Record<string, string> = {
  create: "bg-emerald-500",
  read: "bg-sky-500",
  update: "bg-amber-500",
  delete: "bg-rose-500",
}

function capitalize(value: string): string {
  if (!value) return value
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export function getPermissionMatrixGroupStartIds(actions: string[]): Set<string> {
  const ids = new Set<string>()
  let prevGroup = ""
  for (const action of actions) {
    const group = action.split(":")[0] || "Actions"
    if (group !== prevGroup) {
      ids.add(action)
      ids.add(`group-${group}`)
      prevGroup = group
    }
  }
  return ids
}

export function buildPermissionMatrixColumns({
  actions,
  roleLabel,
  isGranted,
  onToggle,
  onToggleColumn,
  onToggleRow,
  formatResource,
  renderResourceIcon,
  disabled,
}: {
  actions: string[]
  roleLabel: string
  isGranted: (resource: string, action: string) => boolean
  onToggle: (resource: string, action: string) => void
  onToggleColumn?: (action: string) => void
  onToggleRow?: (resource: string, grantAll: boolean) => void
  formatResource?: (resource: string) => string
  renderResourceIcon?: (resource: string) => React.ReactNode
  disabled: boolean
}) {
  const grouped = actions.reduce<Record<string, string[]>>((acc, action) => {
    const group = action.split(":")[0] || "Actions"
    ;(acc[group] ??= []).push(action)
    return acc
  }, {})

  const actionGroups = Object.entries(grouped).map(([groupName, groupActions]) => {
    const dotClass = GROUP_DOT_CLASS[groupName.toLowerCase()] ?? "bg-slate-400"
    return matrixColumn.group({
      id: `group-${groupName}`,
      header: () => (
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary-foreground">
          <span className={`size-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
          {capitalize(groupName)}
        </span>
      ),
      columns: groupActions.map((action) => {
        const shortLabel = action.includes(":")
          ? capitalize(action.split(":").slice(1).join(" "))
          : "Allow"
        return matrixColumn.display({
          id: action,
          header: () =>
            onToggleColumn ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onToggleColumn(action)}
                title={`Toggle ${action} for all resources`}
                className="mx-auto inline-flex cursor-pointer items-center rounded-md px-2 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:bg-accent/70 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              >
                {shortLabel}
              </button>
            ) : (
              <span className="text-xs font-medium text-secondary-foreground">{shortLabel}</span>
            ),
          cell: ({ row }) => {
            const resource = row.original.resource
            const checked = isGranted(resource, action)
            return (
              <div className="flex h-full min-h-[48px] w-full items-center justify-center transition-colors hover:bg-primary/[0.04]">
                <PermissionCheckbox
                  checked={checked}
                  label={`${roleLabel}: ${resource}:${action}`}
                  disabled={disabled}
                  onCheckedChange={() => onToggle(resource, action)}
                />
              </div>
            )
          },
        })
      }),
    })
  })

  return matrixColumn.columns([
    matrixColumn.accessor("resource", {
      header: () => (
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary-foreground">
          Resource
        </span>
      ),
      cell: ({ row }) => {
        const resource = row.original.resource
        const displayName = formatResource ? formatResource(resource) : resource
        const count = actions.filter((action) => isGranted(resource, action)).length
        const isFull = count === actions.length && actions.length > 0
        const isEmpty = count === 0
        const badgeTone = isFull
          ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          : isEmpty
            ? "border-border bg-secondary text-muted-foreground"
            : "border-primary/25 bg-primary/10 text-primary"
        const badge = (
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums transition-colors ${badgeTone} ${
              onToggleRow && !disabled ? "cursor-pointer hover:brightness-95" : ""
            }`}
          >
            {count}/{actions.length}
          </span>
        )

        return (
          <div className="flex min-w-[230px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              {renderResourceIcon && (
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-secondary/60 text-secondary-foreground"
                >
                  {renderResourceIcon(resource)}
                </span>
              )}
              <div className="min-w-0">
                <span className="block truncate font-sans text-[13.5px] font-medium text-foreground">
                  {displayName}
                </span>
                {displayName !== resource && (
                  <span className="block truncate font-mono text-[11px] text-muted-foreground">
                    {resource}
                  </span>
                )}
              </div>
            </div>
            {onToggleRow ? (
              <button
                type="button"
                disabled={disabled}
                onClick={() => onToggleRow(resource, !isFull)}
                title={
                  isFull
                    ? `Revoke all permissions for ${displayName}`
                    : `Grant all permissions for ${displayName}`
                }
                className="rounded-full focus-visible:outline-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {badge}
              </button>
            ) : (
              badge
            )}
          </div>
        )
      },
    }),
    ...actionGroups,
  ])
}
