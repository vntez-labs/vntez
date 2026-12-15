import type { ReactNode } from "react"

export type ConsoleStatusTone =
  | "success"
  | "warning"
  | "info"
  | "danger"
  | "neutral"

export function ConsoleStatus({
  tone = "neutral",
  children,
}: {
  tone?: ConsoleStatusTone
  children: ReactNode
}) {
  return (
    <span className="console-status" data-tone={tone}>
      {children}
    </span>
  )
}
