"use client"

import { cloneElement, useId, useRef, useState, type ReactElement } from "react"
import { createPortal } from "react-dom"

export function ConsoleTooltip({
  label,
  enabled,
  children,
}: {
  label: string
  enabled: boolean
  children: ReactElement<{ "aria-describedby"?: string }>
}) {
  const id = useId()
  const anchor = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{
    top: number
    left: number
  } | null>(null)
  const show = () => {
    if (!enabled || !window.matchMedia("(min-width: 768px)").matches) return
    const rect = anchor.current?.getBoundingClientRect()
    if (rect)
      setPosition({ top: rect.top + rect.height / 2, left: rect.right + 10 })
  }
  const hide = () => setPosition(null)
  return (
    <div
      ref={anchor}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === "Escape") hide()
      }}
    >
      {cloneElement(children, {
        "aria-describedby": enabled && position ? id : undefined,
      })}
      {enabled &&
        position &&
        createPortal(
          <div
            id={id}
            role="tooltip"
            className="console-tooltip"
            style={position}
          >
            {label}
          </div>,
          document.body
        )}
    </div>
  )
}
