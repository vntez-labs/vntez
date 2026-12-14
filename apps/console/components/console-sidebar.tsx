"use client"

import { useEffect, useRef } from "react"
import { ConsoleTooltip } from "./console-tooltip"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { VntezLogo } from "@workspace/ui/components/vntez-logo"
import {
  LayoutDashboard,
  AppWindow,
  Users,
  KeyRound,
  Database,
  HardDrive,
  Send,
  FileText,
  Settings,
  X,
} from "lucide-react"
export const NAV_ITEMS = [
  {
    href: "/",
    label: "Overview",
    icon: LayoutDashboard,
    group: "Workspace",
  },
  {
    href: "/apps",
    label: "Applications",
    icon: AppWindow,
    group: "Workspace",
  },
  {
    href: "/users",
    label: "Users",
    icon: Users,
    group: "Identity & Access",
  },
  {
    href: "/permissions",
    label: "Permissions",
    icon: KeyRound,
    group: "Identity & Access",
  },
  {
    href: "/database",
    label: "Database",
    icon: Database,
    group: "Infrastructure",
  },
  { href: "/storage", label: "R2 Storage", icon: HardDrive, group: "Infrastructure" },
  {
    href: "/telebot",
    label: "TeleBot Subscribers",
    icon: Send,
    group: "Management",
  },
  { href: "/blog-posts", label: "Blog Posts", icon: FileText, group: "Management" },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    group: "Management",
  },
]
export function ConsoleSidebar({
  collapsed = false,
  mobileOpen = false,
  onClose,
}: {
  collapsed?: boolean
  mobileOpen?: boolean
  onClose: () => void
}) {
  const pathname = usePathname()
  const sidebarRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.activeElement as HTMLElement | null
    const sidebar = sidebarRef.current
    const focusable = () =>
      Array.from(
        sidebar?.querySelectorAll<HTMLElement>("a[href], button") ?? []
      )
    focusable()[0]?.focus()
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
      if (event.key !== "Tab") return
      const items = focusable()
      const target = event.shiftKey ? items.at(-1) : items[0]
      if (
        document.activeElement === (event.shiftKey ? items[0] : items.at(-1))
      ) {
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
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
        />
      )}
      <aside
        ref={sidebarRef}
        id="console-navigation"
        aria-label="Console navigation"
        className={`console-sidebar fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border ${mobileOpen ? "translate-x-0" : "invisible -translate-x-full md:visible md:translate-x-0"}`}
      >
        <Link
          href="/"
          onClick={onClose}
          className="console-brand flex h-14 shrink-0 items-center gap-3 border-b border-border px-4"
        >
          <span className="shrink-0">
            <VntezLogo size={28} />
          </span>
          <span className="console-sidebar-label">
            VNTEZ <span className="text-muted-foreground">Console</span>
          </span>
        </Link>
        <button
          onClick={onClose}
          aria-label="Close navigation"
          className="absolute top-4 right-3 md:hidden"
        >
          <X size={18} />
        </button>
        <nav className="console-navigation flex-1 space-y-5 overflow-y-auto p-2 py-5">
          {[...new Set(NAV_ITEMS.map((i) => i.group))].map((group) => (
            <div key={group}>
              <p className="console-sidebar-group px-3 pb-2 text-xs font-medium text-muted-foreground">
                {group}
              </p>
              {NAV_ITEMS.filter((i) => i.group === group).map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href ||
                      pathname.startsWith(item.href + "/")
                return (
                  <ConsoleTooltip
                    key={item.href}
                    label={item.label}
                    enabled={collapsed}
                  >
                    <Link
                      href={item.href}
                      onClick={onClose}
                      aria-label={item.label}
                      aria-current={active ? "page" : undefined}
                      className={`console-nav-link relative mb-0.5 flex items-center gap-3 rounded-md px-3 py-2 text-[13px] ${active ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                    >
                      <item.icon size={16} className="shrink-0" />
                      <span className="console-sidebar-label">
                        {item.label}
                      </span>
                    </Link>
                  </ConsoleTooltip>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="console-sidebar-footer border-t border-border px-5 py-4 text-xs text-muted-foreground">
          VNTEZ Developer Platform
        </div>
      </aside>
    </>
  )
}
