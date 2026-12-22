import type { ReactNode } from "react"

export const GENERAL_INPUT_CLASS =
  "h-10 border-transparent bg-background text-sm shadow-none"

export function GeneralField({
  id,
  label,
  description,
  children,
}: {
  id?: string
  label: string
  description?: string
  children: ReactNode
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-xs font-medium text-foreground">
        {label}
      </label>
      {children}
      {description && (
        <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
  )
}
