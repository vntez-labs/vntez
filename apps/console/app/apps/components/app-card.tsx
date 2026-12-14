"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  MoreHorizontal,
  ExternalLink,
  Trash2,
  Settings,
  AppWindow,
} from "lucide-react"
import type { AppItem } from "@workspace/ui/lib/content-types"

interface AppCardProps {
  app: AppItem
  viewMode: "grid" | "list"
  onRequestDelete: (app: AppItem) => void
}

function getOAuthBadge(app: AppItem): { label: string; tone: string } {
  const clientType =
    (app as AppItem & { clientType?: string; client_type?: string })
      .clientType ??
    (app as AppItem & { client_type?: string }).client_type
  if (!app.clientId) {
    return {
      label: "Not configured",
      tone: "bg-muted text-muted-foreground",
    }
  }
  if (clientType === "confidential") {
    return {
      label: "Confidential",
      tone: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
    }
  }
  if (clientType === "public") {
    return {
      label: "Public",
      tone: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
    }
  }
  return {
    label: "Not configured",
    tone: "bg-muted text-muted-foreground",
  }
}

function getRegistryBadge(status: string): { label: string; tone: string } {
  if (status === "active") {
    return {
      label: "Active",
      tone: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    }
  }
  return {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1) : "Inactive",
    tone: "bg-muted text-muted-foreground",
  }
}

export function AppCard({ app, viewMode, onRequestDelete }: AppCardProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const href = `/apps/${encodeURIComponent(app.id)}`
  const homepageUrl = app.url || null
  const oauth = getOAuthBadge(app)
  const registry = getRegistryBadge(app.status)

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

  const overflowMenu = (
    <div
      ref={menuRef}
      className="relative"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={`Actions for ${app.name}`}
        onClick={() => setMenuOpen((prev) => !prev)}
        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-200 hover:bg-muted hover:text-foreground"
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {menuOpen && (
        <div className="absolute right-0 z-30 mt-1 w-44 rounded-xl border border-border bg-card p-1 shadow-lg">
          <Link
            href={href}
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-muted"
          >
            <Settings className="h-3.5 w-3.5 text-muted-foreground" />
            <span>Open workspace</span>
          </Link>
          {homepageUrl && (
            <a
              href={homepageUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground transition-colors hover:bg-muted"
            >
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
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
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-rose-600 transition-colors hover:bg-rose-500/10 dark:text-rose-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Delete application</span>
          </button>
        </div>
      )}
    </div>
  )

  if (viewMode === "list") {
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
        className="group flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3 transition-all duration-200 hover:border-muted-foreground/40"
      >
        <div className="flex min-w-0 items-center gap-3">
          {app.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={app.avatarUrl}
              alt={app.name}
              className="h-8 w-8 shrink-0 rounded-lg object-cover ring-1 ring-border"
            />
          ) : (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground ring-1 ring-border">
              <AppWindow className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold text-foreground group-hover:text-primary">
                {app.name}
              </span>
              <span className="hidden truncate font-mono text-[11px] text-muted-foreground sm:inline">
                {app.id}
              </span>
            </div>
            <div className="truncate font-mono text-xs text-muted-foreground">
              {homepageUrl ? homepageUrl.replace(/^https?:\/\//, "") : "No homepage URL"}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            className={`hidden rounded-md px-2 py-0.5 text-[11px] font-medium sm:inline-flex ${registry.tone}`}
          >
            {registry.label}
          </span>
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${oauth.tone}`}
          >
            OAuth: {oauth.label}
          </span>
          {overflowMenu}
        </div>
      </div>
    )
  }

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
      className="group flex cursor-pointer flex-col justify-between rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-muted-foreground/40"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-3">
            {app.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={app.avatarUrl}
                alt={app.name}
                className="h-9 w-9 shrink-0 rounded-lg object-cover ring-1 ring-border"
              />
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground ring-1 ring-border">
                <AppWindow className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                {app.name}
              </h2>
              <p className="truncate font-mono text-[11px] text-muted-foreground">
                {app.id}
              </p>
            </div>
          </div>
          {overflowMenu}
        </div>

        <p className="line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-muted-foreground">
          {app.description || "No description provided."}
        </p>

        <div className="truncate font-mono text-[11px] text-muted-foreground">
          {homepageUrl ? (
            <a
              href={homepageUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 hover:text-foreground hover:underline"
            >
              <span className="truncate">{homepageUrl.replace(/^https?:\/\//, "")}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
            </a>
          ) : (
            <span className="italic opacity-60">No homepage URL</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${registry.tone}`}
        >
          {registry.label}
        </span>
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${oauth.tone}`}
        >
          OAuth: {oauth.label}
        </span>
      </div>
    </div>
  )
}
