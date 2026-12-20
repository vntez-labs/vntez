"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { IconExternalLink as ExternalLink, IconDots as MoreHorizontal, IconSettings as Settings, IconTrash as Trash2 } from "@workspace/ui/icons"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { AppRegistryLogo } from "@/features/dashboard/ui/app-registry-logo"
import { ConsoleStatus } from "@/components/console/status/status"
import { getOAuthState } from "./apps-table"

interface AppCardProps {
  app: AppItem
  onRequestDelete: (app: AppItem) => void
}

export function AppCard({ app, onRequestDelete }: AppCardProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const href = `/apps/${encodeURIComponent(app.id)}`
  const homepageUrl = app.url || null
  const oauth = getOAuthState(app)

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener("mousedown", onPointerDown)
    return () => document.removeEventListener("mousedown", onPointerDown)
  }, [menuOpen])

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          router.push(href)
        }
      }}
      className="group flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/20"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <AppRegistryLogo name={app.name} url={app.avatarUrl} />
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                {app.name}
              </h2>
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {app.id}
              </p>
            </div>
          </div>

          <div
            ref={menuRef}
            className="relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label={`Actions for ${app.name}`}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="flex size-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <MoreHorizontal className="size-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 z-30 mt-1 w-44 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg">
                <Link
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-foreground hover:bg-accent"
                >
                  <Settings className="size-3.5 text-muted-foreground" />
                  <span>Open workspace</span>
                </Link>
                {homepageUrl && (
                  <a
                    href={homepageUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-foreground hover:bg-accent"
                  >
                    <ExternalLink className="size-3.5 text-muted-foreground" />
                    <span>Visit homepage</span>
                  </a>
                )}
                <div className="my-1 border-t border-border" />
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onRequestDelete(app)
                  }}
                  className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="size-3.5" />
                  <span>Delete application</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {app.description && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
            {app.description}
          </p>
        )}

        {homepageUrl && (
          <div className="truncate font-mono text-[11px] text-muted-foreground">
            <a
              href={homepageUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
            >
              <span className="truncate">
                {homepageUrl.replace(/^https?:\/\//, "").replace(/\/$/, "")}
              </span>
              <ExternalLink className="size-3 shrink-0 opacity-60" />
            </a>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
        <ConsoleStatus tone={app.status === "active" ? "success" : "neutral"}>
          {app.status === "active"
            ? "Active"
            : app.status
              ? app.status.charAt(0).toUpperCase() + app.status.slice(1)
              : "Inactive"}
        </ConsoleStatus>
        <ConsoleStatus tone={oauth.tone}>OAuth: {oauth.label}</ConsoleStatus>
      </div>
    </div>
  )
}
