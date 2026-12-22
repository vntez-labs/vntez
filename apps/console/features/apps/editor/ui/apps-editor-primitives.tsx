"use client"

import type { ReactNode } from "react"
import { IconCheck as Check } from "@workspace/ui/icons"

export function ClientTypeCard({
  selected,
  icon,
  title,
  description,
  onClick,
}: {
  selected: boolean
  icon: ReactNode
  title: string
  description: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`flex cursor-pointer items-start gap-3 rounded-xl p-4 text-left transition-colors ${
        selected
          ? "bg-primary/10 text-foreground"
          : "bg-secondary/60 text-foreground hover:bg-secondary"
      }`}
    >
      <span
        className={`mt-0.5 shrink-0 rounded-lg p-1.5 ${
          selected ? "bg-primary text-primary-foreground" : "bg-background text-muted-foreground"
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 space-y-0.5">
        <span className="block text-xs font-semibold text-foreground">{title}</span>
        <span className="block text-[11px] leading-relaxed text-muted-foreground">{description}</span>
      </span>
      {selected && <Check className="size-4 shrink-0 text-primary" aria-hidden="true" />}
    </button>
  )
}

export function Field({
  label,
  required = false,
  children,
}: {
  label: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-foreground">
        {label}
        {required && (
          <span className="ml-0.5 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
    </div>
  )
}
