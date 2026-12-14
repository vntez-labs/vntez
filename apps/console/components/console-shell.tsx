"use client"

import React, { useCallback, useState } from "react"
import { useSidebarPreference } from "@/hooks/use-sidebar-preference"
import { Menu, PanelLeftClose } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import { IconArrowLeft, IconBook } from "@tabler/icons-react"
import { useAuthStore } from "@workspace/auth/store"
import { UserDropdown } from "@/components/user-dropdown"
import { ThemeToggle } from "@/components/theme-toggle"
import { ConsoleSidebar, NAV_ITEMS } from "@/components/console-sidebar"
import { ConsoleAccessDenied } from "@/components/console-access-denied"
import { getDocsBaseUrl } from "@/lib/portal-url"

export function ConsoleShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { collapsed, toggle } = useSidebarPreference()
  const [mobileOpen, setMobileOpen] = useState(false)
  const closeMobile = useCallback(() => setMobileOpen(false), [])
  const router = useRouter()
  const { user, logout, isLoading } = useAuthStore()

  const isSubPage =
    pathname.includes("/editor") ||
    pathname.split("/").filter(Boolean).length > 1

  // Check if current user has administrator role
  const isAdmin = Boolean(
    user?.app_id === null &&
    (user.role === "admin" || user.roles?.includes("admin"))
  )

  // If user is authenticated but not an Admin, show access denied view
  if (!isLoading && user && !isAdmin) {
    return <ConsoleAccessDenied user={user} onLogout={logout} />
  }

  return (
    <div className="console-ui flex min-h-screen w-full bg-background text-foreground">
      <ConsoleSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={closeMobile}
      />
      <div className="console-content flex w-full min-w-0 flex-1 flex-col">
        <header
          className={`sticky top-0 z-20 flex h-14 items-center justify-between gap-2 border-b border-border bg-card px-4 sm:px-6`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="console-navigation"
              onClick={() => setMobileOpen(true)}
              className="p-1 md:hidden"
            >
              <Menu size={18} />
            </button>
            <button
              aria-label={
                collapsed ? "Expand navigation" : "Collapse navigation"
              }
              aria-expanded={!collapsed}
              aria-controls="console-navigation"
              onClick={toggle}
              className="console-collapse-trigger hidden rounded-md p-2 text-muted-foreground hover:bg-muted md:block"
            >
              <PanelLeftClose size={17} />
            </button>
            {isSubPage && (
              <button
                type="button"
                onClick={() => router.back()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-muted px-2.5 py-1.5 text-xs font-medium text-foreground shadow-2xs transition-all hover:bg-muted/80"
                title="Go back"
              >
                <IconArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>
            )}
            <div className="flex min-w-0 items-center gap-2 text-xs">
              <span className="text-muted-foreground">Console</span>
              <span className="text-muted-foreground/50">/</span>
              <span className="truncate font-semibold text-foreground">
                {pathname.includes("/apps/editor")
                  ? "Application Editor"
                  : pathname.includes("/blog-posts/editor")
                    ? "Post Editor"
                    : NAV_ITEMS.find((item) => item.href === pathname)?.label ||
                      (pathname.startsWith("/apps/")
                        ? "Application Workspace"
                        : "Dashboard")}
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <a
              href={getDocsBaseUrl()}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex 2xl:px-3"
              title="View VNTEZ Technical Documentation"
            >
              <IconBook className="h-3.5 w-3.5 text-primary" />
              <span>API Docs</span>
            </a>
            <ThemeToggle />
            <UserDropdown />
          </div>
        </header>
        <main className="w-full max-w-full min-w-0 flex-1 bg-background p-4 sm:p-5 lg:p-6 2xl:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
