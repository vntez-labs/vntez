import type { ReactNode } from "react"

export function GeneralSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="grid grid-cols-1 gap-4 rounded-xl border border-border/80 bg-card p-5 shadow-sm sm:p-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-8">
      <div className="max-w-xs">
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}
