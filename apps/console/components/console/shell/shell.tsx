"use client"

import React, { useCallback, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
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
import { getApplicationIdFromPathname } from "@/lib/navigation-context"
import { isGlobalAdmin } from "@vntez/sdk"

function resolveBreadcrumb(pathname: string): { parent?: { label: string; href: string }; current: string } {
  if (pathname.includes("/apps/editor")) {
    return { parent: { label: "Applications", href: "/apps" }, current: "Application Editor" }
  }
  if (pathname.includes("/blog-posts/editor")) {
    return { parent: { label: "Blog Posts", href: "/blog-posts" }, current: "Post Editor" }
  }
  const nav = NAV_ITEMS.find((item) => item.href === pathname)
  return { current: nav?.label ?? "Overview" }
}

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { collapsed, toggle } = useSidebarPreference()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  const { user, logout, isLoading } = useAuthStore()
  const isApplicationContext = Boolean(getApplicationIdFromPathname(pathname))

  const isAdmin = isGlobalAdmin(user)

  if (!isLoading && user && !isAdmin) {
    return <ConsoleAccessDenied user={user} onLogout={logout} />
  }

  const crumb = resolveBreadcrumb(pathname)

  return (
    <div className="console-ui flex min-h-screen w-full bg-background text-foreground">
      <ConsoleSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={closeMobile}
      />
      <div className="console-content flex w-full min-w-0 flex-1 flex-col">
        <header className="console-navbar sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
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
            {!isApplicationContext && <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[13px]">
              <Link
                href="/"
                className="text-secondary-foreground hover:text-foreground"
              >
                Console
              </Link>
              {crumb.parent && (
                <>
                  <span className="text-muted-foreground">/</span>
                  <Link
                    href={crumb.parent.href}
                    className="hidden text-secondary-foreground hover:text-foreground sm:inline"
                  >
                    {crumb.parent.label}
                  </Link>
                </>
              )}
              <span className="text-muted-foreground">/</span>
              <span className="truncate font-semibold text-foreground">
                {crumb.current}
              </span>
            </nav>}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command search"
              className="flex h-8.5 cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-2.5 text-[13px] text-secondary-foreground hover:border-muted-foreground hover:text-foreground sm:w-56 sm:justify-between"
            >
              <span className="flex items-center gap-2">
                <Search className="size-3.5" />
                <span className="hidden sm:inline">Search console...</span>
              </span>
              <kbd className="hidden rounded border border-input bg-card px-1.5 py-0.5 font-mono text-[11px] text-secondary-foreground sm:inline">
                ⌘K
              </kbd>
            </button>

            <a
              href={getDocsBaseUrl()}
              target="_blank"
              rel="noreferrer"
              className="hidden h-8.5 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-secondary-foreground hover:bg-accent hover:text-foreground sm:inline-flex"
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

      <ConsoleCommandMenu open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  )
}
