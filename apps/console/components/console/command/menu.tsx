"use client"

import React, { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useQuery } from "@tanstack/react-query"
import { IconAppWindow as AppWindow, IconBook as BookOpen, IconExternalLink as ExternalLink, IconMoon as Moon, IconPlus as Plus, IconSearch as Search, IconSun as Sun } from "@workspace/ui/icons"
import { api } from "@workspace/ui/lib/api-client"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { queryKeys } from "@/lib/query-keys"
import { isImeComposing } from "@/lib/keyboard-utils"
import { NAV_ITEMS } from "../nav/items"
import { getDocsBaseUrl, getPortalBaseUrl } from "@/lib/portal-url"

interface CommandEntry {
  id: string
  label: string
  meta?: string
  group: string
  icon: React.ComponentType<{ className?: string }>
  keywords?: string
  run: () => void
}

export function ConsoleCommandMenu({
  open,
  onOpenChange,
  isDeveloper = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  isDeveloper?: boolean
}) {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [query, setQuery] = useState("")
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const appsQuery = useQuery({
    queryKey: queryKeys.apps.list,
    queryFn: async ({ signal }) => {
      const res = await api.get<{ success: boolean; apps: AppItem[] }>("/api/apps", {
        signal,
        silent: true,
      })
      return Array.isArray(res.apps) ? res.apps : []
    },
    enabled: open,
  })
  const apps = useMemo(
    () => (Array.isArray(appsQuery.data) ? appsQuery.data : []),
    [appsQuery.data]
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isImeComposing(e)) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        onOpenChange(!open)
      } else if (e.key === "Escape" && open) {
        e.preventDefault()
        onOpenChange(false)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onOpenChange])

  useEffect(() => {
    if (!open) {
      setQuery("")
      setActiveIndex(0)
      return
    }
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  const entries = useMemo<CommandEntry[]>(() => {
    const go = (href: string) => {
      onOpenChange(false)
      router.push(href)
    }
    const openExternal = (url: string) => {
      onOpenChange(false)
      window.open(url, "_blank", "noopener,noreferrer")
    }

    const visibleNavItems = isDeveloper ? NAV_ITEMS.filter((item) => item.href === "/apps") : NAV_ITEMS
    const navEntries: CommandEntry[] = visibleNavItems.map((item) => ({
      id: `nav:${item.href}`,
      label: item.label,
      meta: item.group,
      group: "Navigation",
      icon: item.icon,
      keywords: `${item.label} ${item.group} ${item.href}`,
      run: () => go(item.href),
    }))

    const appEntries: CommandEntry[] = apps.map((app) => ({
      id: `app:${app.id}`,
      label: app.name,
      meta: app.id,
      group: "Applications",
      icon: AppWindow,
      keywords: `${app.name} ${app.id} ${app.url || ""}`,
      run: () => go(`/apps/${encodeURIComponent(app.id)}`),
    }))

    const isDark = theme === "dark"
    const actionEntries: CommandEntry[] = [
      {
        id: "action:new-app",
        label: "Register new application",
        meta: "/apps/editor",
        group: "Actions",
        icon: Plus,
        keywords: "create add application oauth",
        run: () => go("/apps/editor"),
      },
      {
        id: "action:new-post",
        label: "Create blog post",
        meta: "/blog-posts/editor",
        group: "Actions",
        icon: Plus,
        keywords: "write article blog post",
        run: () => go("/blog-posts/editor"),
      },
      {
        id: "action:theme",
        label: isDark ? "Switch to light mode" : "Switch to dark mode",
        group: "Actions",
        icon: isDark ? Sun : Moon,
        keywords: "theme appearance dark light",
        run: () => {
          setTheme(isDark ? "light" : "dark")
          onOpenChange(false)
        },
      },
      {
        id: "action:docs",
        label: "Open API Documentation",
        meta: "External",
        group: "Resources",
        icon: BookOpen,
        keywords: "docs openapi reference",
        run: () => openExternal(getDocsBaseUrl()),
      },
      {
        id: "action:portal",
        label: "Open VNTEZ Portal",
        meta: "External",
        group: "Resources",
        icon: ExternalLink,
        keywords: "web portal public site",
        run: () => openExternal(getPortalBaseUrl()),
      },
    ]

    return [
      ...navEntries,
      ...appEntries,
      ...actionEntries.filter((entry) => !isDeveloper || entry.id !== "action:new-post"),
    ]
  }, [apps, isDeveloper, onOpenChange, router, setTheme, theme])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    return entries.filter((entry) =>
      `${entry.label} ${entry.meta ?? ""} ${entry.keywords ?? ""}`
        .toLowerCase()
        .includes(q)
    )
  }, [entries, query])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  const groups = Array.from(new Set(filtered.map((e) => e.group)))

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[12vh] backdrop-blur-[2px]"
      onClick={() => onOpenChange(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command search"
        className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            data-borderless-input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (isImeComposing(e)) return
              if (e.key === "ArrowDown") {
                e.preventDefault()
                setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0))
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                setActiveIndex((i) =>
                  filtered.length ? (i - 1 + filtered.length) % filtered.length : 0
                )
              } else if (e.key === "Enter" && filtered[activeIndex]) {
                e.preventDefault()
                filtered[activeIndex].run()
              }
            }}
            placeholder="Jump to page, application, or action..."
            className="h-12 w-full border-0 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted-foreground">
              No matching commands or resources.
            </p>
          ) : (
            groups.map((group) => (
              <div key={group} className="mb-1 last:mb-0">
                <p className="px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground">
                  {group}
                </p>
                {filtered
                  .filter((e) => e.group === group)
                  .map((entry) => {
                    const idx = filtered.indexOf(entry)
                    const active = idx === activeIndex
                    const Icon = entry.icon
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={entry.run}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                          active
                            ? "bg-accent text-foreground"
                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-2.5">
                          <Icon className="size-4 shrink-0 text-muted-foreground" />
                          <span className="truncate font-medium text-foreground">
                            {entry.label}
                          </span>
                        </span>
                        {entry.meta && (
                          <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                            {entry.meta}
                          </span>
                        )}
                      </button>
                    )
                  })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
