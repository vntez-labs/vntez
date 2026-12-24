"use client"

import React, { useCallback, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { IconBook as BookOpen, IconMenu as Menu, IconLayoutSidebarLeftCollapse as PanelLeftClose, IconSearch as Search } from "@workspace/ui/icons"
import { useSidebarPreference } from "@/hooks/use-sidebar-preference"
import { useAuthStore } from "@workspace/auth/store"
import { UserDropdown } from "@/components/console/account/user-dropdown"
import { ThemeToggle } from "@/components/console/appearance/theme-toggle"
import { ConsoleSidebar } from "@/components/console/sidebar/sidebar"
import { NAV_ITEMS } from "@/components/console/nav/items"
import { ConsoleAccessDenied } from "@/components/console/access/denied"
import { ConsoleCommandMenu } from "@/components/console/command/menu"
import { getDocsBaseUrl } from "@/lib/portal-url"
import { getApplicationIdFromPathname, getApplicationWorkspaceTab } from "@/lib/navigation-context"
import { APP_WORKSPACE_TABS } from "@/features/apps/workspace/model/app-navigation"
import { useAppWorkspaceStore } from "@/features/apps/workspace/model/app-workspace-store"
import { isGlobalAdmin } from "@vntez/sdk"

function resolveBreadcrumb(pathname: string): { parent?: { label: string; href: string }; current: string } {
  if (pathname.includes("/apps/editor")) {
    return { parent: { label: "Applications", href: "/apps" }, current: "Create Application" }
  }
  if (pathname.includes("/blog-posts/editor")) {
    return { parent: { label: "Blog Posts", href: "/blog-posts" }, current: "Post Editor" }
  }
  const nav = NAV_ITEMS.find((item) => item.href === pathname)
  return { current: nav?.label ?? "Overview" }
}

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const { collapsed, toggle } = useSidebarPreference()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  const { user, logout, isLoading } = useAuthStore()
  const appId = getApplicationIdFromPathname(pathname)
  const isApplicationContext = Boolean(appId)
  const { app: workspaceApp } = useAppWorkspaceStore()
  const activeTab = appId ? getApplicationWorkspaceTab(pathname, appId) : "general"
  const activeWorkspaceTab = APP_WORKSPACE_TABS.find((item) => item.id === activeTab)

  const isAdmin = isGlobalAdmin(user)
  const isDeveloper = user?.role === "developer" || user?.roles?.includes("developer") === true
  const canManageApplications = pathname === "/apps" || pathname === "/apps/editor" || pathname.startsWith("/apps/")

  React.useEffect(() => {
    if (!isLoading && isDeveloper && !canManageApplications) router.replace("/apps")
  }, [canManageApplications, isDeveloper, isLoading, router])

  if (!isLoading && user && !isAdmin && !isDeveloper) {
    return <ConsoleAccessDenied user={user} onLogout={logout} />
  }
  if (!isLoading && isDeveloper && !canManageApplications) return null

  const crumb = resolveBreadcrumb(pathname)

  return (
    <div className="console-ui flex min-h-screen w-full bg-background text-foreground">
      <ConsoleSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        isDeveloper={isDeveloper && !isAdmin}
        onClose={closeMobile}
      />
      <div className="console-content flex w-full min-w-0 flex-1 flex-col">
        <header className="console-navbar sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border/80 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="console-navigation"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground md:hidden"
            >
              <Menu size={18} />
            </button>
            <button
              type="button"
              aria-label={
                collapsed ? "Expand navigation" : "Collapse navigation"
              }
              aria-expanded={!collapsed}
              aria-controls="console-navigation"
              onClick={toggle}
              className="console-collapse-trigger hidden cursor-pointer rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground md:block"
            >
              <PanelLeftClose size={17} />
            </button>
            {isApplicationContext && appId ? (
              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
                <Link
                  href="/apps"
                  className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline"
                >
                  Apps
                </Link>
                <span className="hidden text-muted-foreground/60 sm:inline">/</span>
                <span className="max-w-[160px] truncate font-medium text-foreground sm:max-w-[220px]">
                  {workspaceApp?.id === appId ? workspaceApp.name : appId}
                </span>
                <span className="hidden text-muted-foreground/60 md:inline">/</span>
                <span className="hidden truncate font-semibold text-foreground md:inline">
                  {activeWorkspaceTab?.label ?? "General"}
                </span>
              </nav>
            ) : (
              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
                <Link
                  href="/"
                  className="text-muted-foreground transition-colors hover:text-foreground"
                >
                  Console
                </Link>
                {crumb.parent && (
                  <>
                    <span className="text-muted-foreground/60">/</span>
                    <Link
                      href={crumb.parent.href}
                      className="hidden text-muted-foreground transition-colors hover:text-foreground sm:inline"
                    >
                      {crumb.parent.label}
                    </Link>
                  </>
                )}
                <span className="text-muted-foreground/60">/</span>
                <span className="truncate font-semibold text-foreground">
                  {crumb.current}
                </span>
              </nav>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command search"
              className="flex h-8.5 cursor-pointer items-center gap-2 rounded-lg border border-border/80 bg-secondary/40 px-2.5 text-[13px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:w-48 sm:justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="size-3.5" />
                <span className="hidden sm:inline">Search...</span>
              </span>
              <kbd className="hidden rounded border border-border/70 bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline">
                ⌘K
              </kbd>
            </button>

            <a
              href={getDocsBaseUrl()}
              target="_blank"
              rel="noreferrer"
              className="hidden h-8.5 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground sm:inline-flex"
              title="View VNTEZ Technical Documentation"
            >
              <BookOpen className="size-4 text-primary" />
              <span>Docs</span>
            </a>

            <ThemeToggle />
            <UserDropdown />
          </div>
        </header>

        <main className="w-full max-w-full min-w-0 flex-1 bg-background px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      <ConsoleCommandMenu open={commandOpen} onOpenChange={setCommandOpen} isDeveloper={isDeveloper && !isAdmin} />
    </div>
  )
}
