import type { ReactNode } from "react"

export function ConsolePageHeader({
  title,
  badge,
  actions,
}: {
  title: string
  badge?: ReactNode
  actions?: ReactNode
}) {
  const hasToolbar = Boolean(badge || actions)

  return (
    <header className={hasToolbar ? "flex min-h-9 flex-wrap items-center gap-2" : "sr-only"}>
      <h1 className="sr-only">{title}</h1>
      {badge && <div className="mr-auto text-[13px] text-secondary-foreground tabular-nums">{badge}</div>}
      {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}
