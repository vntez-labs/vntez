import type { ReactNode } from "react"

export function ConsoleStatus({
  tone = "neutral",
  children,
}: {
  tone?: "success" | "warning" | "info" | "neutral"
  children: ReactNode
}) {
  return (
    <span className="console-status" data-tone={tone}>
      {children}
    </span>
  )
}
