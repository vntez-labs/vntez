"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { IconChevronDown, IconLayoutDashboard, IconSettings, IconX, TablerIcon } from "@workspace/ui/icons"
import { VntezLogo } from "@workspace/ui/components/vntez-logo"
import { api } from "@workspace/ui/lib/api-client"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { AppRegistryLogo } from "@/features/dashboard/ui/app-registry-logo"
import { useAppWorkspaceStore } from "@/features/apps/workspace/model/app-workspace-store"
import { APP_NAV_GROUPS, APP_WORKSPACE_TABS } from "@/features/apps/workspace/model/app-navigation"
import type { WorkspaceTab } from "@/features/apps/workspace/model/types"
import { getApplicationIdFromPathname, getApplicationWorkspaceTab } from "@/lib/navigation-context"
import { queryKeys } from "@/lib/query-keys"
import { NAV_ITEMS } from "../nav/items"
import { ConsoleTooltip } from "../tooltip/tooltip"

function AppSwitcher({
  appId,
  app,
  activeTab,
  collapsed,
  onClose,
}: {
  appId: string
  app?: AppItem
  activeTab: WorkspaceTab
  collapsed: boolean
  onClose: () => void
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const { isDirty } = useAppWorkspaceStore()
  const appsQuery = useQuery({
    queryKey: queryKeys.apps.list,
    queryFn: async ({ signal }) => {
      const response = await api.get<{ success: boolean; apps: AppItem[] }>("/api/apps", {
        signal,
        silent: true,
      })
      return Array.isArray(response.apps) ? response.apps : []
    },
    enabled: Boolean(appId),
  })
  const applications = Array.isArray(appsQuery.data) ? appsQuery.data : []
  const currentApp = app?.id === appId ? app : applications.find((item) => item.id === appId)
  const name = currentApp?.name ?? appId

  useEffect(() => {
    if (!open) return
    const handlePointer = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("mousedown", handlePointer)
    document.addEventListener("keydown", handleKey)
    return () => {
      document.removeEventListener("mousedown", handlePointer)
      document.removeEventListener("keydown", handleKey)
    }
  }, [open])

  return (
    <div ref={containerRef} className="relative border-b border-border/70 px-2.5 py-2.5">
      <button
        type="button"
        aria-label={`Switch application. Current application: ${name}`}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-xl border border-border/70 bg-background/80 px-2 py-2 text-left transition-colors hover:border-border hover:bg-background focus-visible:outline-2 focus-visible:outline-primary ${collapsed ? "justify-center border-transparent bg-transparent px-0 hover:border-transparent" : ""}`}
      >
        <AppRegistryLogo name={name} url={currentApp?.avatarUrl} size="sm" />
        {!collapsed && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13.5px] font-semibold leading-tight text-foreground">{name}</span>
            <span className="mt-0.5 block text-[11px] leading-tight text-muted-foreground">
              {applications.length ? `${applications.length} applications` : "Switch application"}
            </span>
          </span>
        )}
        {!collapsed && <IconChevronDown className={`size-4 shrink-0 text-muted-foreground transition-transform duration-150 ${open ? "rotate-180" : ""}`} />}
      </button>

      {open && (
        <div className={`animate-in fade-in-0 zoom-in-95 absolute z-50 origin-top rounded-xl border border-border bg-popover p-1.5 shadow-xl duration-150 ${collapsed ? "top-2 left-[calc(100%+8px)] w-64" : "top-full left-2.5 right-2.5 mt-1.5"}`}>
          <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            Applications ({applications.length})
          </p>
          {appsQuery.isLoading ? (
            <p className="px-2.5 py-2 text-[13px] text-secondary-foreground" role="status">Loading applications…</p>
          ) : appsQuery.isError ? (
            <button type="button" onClick={() => appsQuery.refetch()} className="w-full rounded-md px-2.5 py-2 text-left text-[13px] text-destructive hover:bg-accent">Could not load applications · Retry</button>
          ) : applications.length ? (
            <div className="max-h-72 overflow-y-auto space-y-0.5">
              {applications.map((item) => (
                <Link
                  key={item.id}
                  href={activeTab === "general"
                    ? `/apps/${encodeURIComponent(item.id)}`
                    : `/apps/${encodeURIComponent(item.id)}/${activeTab}`}
                  onClick={(e) => {
                    if (
                      item.id !== appId &&
                      isDirty &&
                      !window.confirm("You have unsaved changes. Leave this application?")
                    ) {
                      e.preventDefault()
                      return
                    }
                    setOpen(false)
                    onClose()
                  }}
                  aria-current={item.id === appId ? "page" : undefined}
                  className={`flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors hover:bg-accent/70 ${item.id === appId ? "bg-primary/10 font-semibold text-primary" : "text-secondary-foreground hover:text-foreground"}`}
                >
                  <AppRegistryLogo name={item.name} url={item.avatarUrl} size="sm" />
                  <span className="min-w-0 flex-1 truncate">{item.name}</span>
                  {item.id === appId && <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />}
                </Link>
              ))}
            </div>
          ) : (
            <p className="px-2.5 py-2 text-[13px] text-secondary-foreground">No applications available.</p>
          )}
          <div className="mt-1 border-t border-border pt-1">
            <Link
              href="/apps"
              onClick={() => { setOpen(false); onClose() }}
              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground"
            >
              <span aria-hidden="true">←</span>
              <span>All applications</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export function ConsoleSidebar({
  collapsed = false,
  mobileOpen = false,
  isDeveloper = false,
  onClose,
}: {
  collapsed?: boolean
  mobileOpen?: boolean
  isDeveloper?: boolean
  onClose: () => void
}) {
  const pathname = usePathname()
  const sidebarRef = useRef<HTMLElement>(null)
  const appId = getApplicationIdFromPathname(pathname)
  const { app } = useAppWorkspaceStore()
  const activeTab = APP_WORKSPACE_TABS.find((item) => item.id === (appId ? getApplicationWorkspaceTab(pathname, appId) : "general"))?.id ?? "general"
  const compact = collapsed && !mobileOpen
  const visibleNavItems = isDeveloper ? NAV_ITEMS.filter((item) => item.href === "/apps") : NAV_ITEMS

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.activeElement as HTMLElement | null
    const sidebar = sidebarRef.current
    const focusable = () => Array.from(sidebar?.querySelectorAll<HTMLElement>("a[href], button, select") ?? [])
    focusable()[0]?.focus()
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key !== "Tab") return
      const items = focusable()
      const target = event.shiftKey ? items.at(-1) : items[0]
      if (document.activeElement === (event.shiftKey ? items[0] : items.at(-1))) {
        event.preventDefault()
        target?.focus()
      }
    }
    document.addEventListener("keydown", keydown)
    return () => {
      document.removeEventListener("keydown", keydown)
      previous?.focus()
    }
  }, [mobileOpen, onClose])

  const isActivePath = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`)

  return (
    <>
      {mobileOpen && <button aria-label="Close navigation" onClick={onClose} className="fixed inset-0 z-30 bg-black/40 md:hidden" />}
      <aside
        ref={sidebarRef}
        id="console-navigation"
        aria-label={appId ? "Application navigation" : "Console navigation"}
        className={`console-sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border ${mobileOpen ? "translate-x-0" : "invisible -translate-x-full md:visible md:translate-x-0"}`}
      >
        <Link href="/" onClick={onClose} className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border/80 px-4 transition-colors hover:bg-accent/40">
          <span className="shrink-0"><VntezLogo size={26} /></span>
          <span className="console-sidebar-label font-display text-sm font-semibold tracking-tight text-foreground">VNTEZ <span className="font-normal text-muted-foreground">Console</span></span>
        </Link>
        <button onClick={onClose} aria-label="Close navigation" className="absolute top-3.5 right-3 rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"><IconX size={18} /></button>

        {appId ? (
          <>
            <AppSwitcher appId={appId} app={app ?? undefined} activeTab={activeTab} collapsed={compact} onClose={onClose} />
            <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3.5">
              {APP_NAV_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="console-sidebar-group px-2.5 pb-1.5 font-semibold text-muted-foreground">{group.label}</p>
                  <div className="space-y-0.5">
                    {group.items.map((item) => {
                      const active = activeTab === item.id
                      const Icon = (active ? item.activeIcon : item.icon) ?? IconSettings
                      return (
                        <ConsoleTooltip key={item.id} label={item.label} enabled={compact}>
                          <Link
                            href={item.id === "general"
                              ? `/apps/${encodeURIComponent(appId)}`
                              : `/apps/${encodeURIComponent(appId)}/${item.id}`}
                            onClick={onClose}
                            aria-current={active ? "page" : undefined}
                            className={`console-nav-link relative flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-medium transition-colors ${active ? "" : "text-secondary-foreground hover:bg-accent/60 hover:text-foreground"}`}
                          >
                            <Icon size={17} strokeWidth={active ? 2.1 : 1.7} className={active ? "shrink-0 text-primary" : "shrink-0 text-muted-foreground"} />
                            <span className="console-sidebar-label">{item.label}</span>
                          </Link>
                        </ConsoleTooltip>
                      )
                    })}
                  </div>
                </div>
              ))}
            </nav>
          </>
        ) : (
          <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
            {[...new Set(visibleNavItems.map((item) => item.group))].map((group) => (
              <div key={group}>
                <p className="console-sidebar-group px-2.5 pb-1.5 font-semibold text-muted-foreground">{group}</p>
                <div className="space-y-0.5">
                  {visibleNavItems.filter((item) => item.group === group).map((item) => {
                    const active = isActivePath(item.href)
                    const Icon: TablerIcon = (active ? item.activeIcon : item.icon) ?? IconLayoutDashboard
                    return (
                      <ConsoleTooltip key={item.href} label={item.label} enabled={compact}>
                        <Link href={item.href} onClick={onClose} aria-label={item.label} aria-current={active ? "page" : undefined} className={`console-nav-link relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13.5px] font-medium transition-colors ${active ? "" : "text-secondary-foreground hover:bg-accent/60 hover:text-foreground"}`}>
                          <Icon size={17} strokeWidth={active ? 2.1 : 1.7} className={active ? "shrink-0 text-primary" : "shrink-0 text-muted-foreground"} />
                          <span className="console-sidebar-label">{item.label}</span>
                        </Link>
                      </ConsoleTooltip>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>
        )}

        <div className="console-sidebar-footer flex items-center gap-2 border-t border-border/80 px-4 py-3 text-[11px] font-medium tracking-wide text-muted-foreground">
          <span className="size-1.5 shrink-0 rounded-full bg-emerald-500" aria-hidden="true" />
          <span>VNTEZ Control Plane</span>
        </div>
      </aside>
    </>
  )
}
