"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useAuthStore } from "@workspace/auth/store"
import { fixVietnameseEncoding } from "@workspace/auth/encoding"
import { IconChevronDown as ChevronDown, IconExternalLink as ExternalLink, IconLogout as LogOut, IconSettings as Settings, IconShieldCheck as ShieldCheck, IconUsers as UsersRound } from "@workspace/ui/icons"
import { getPortalBaseUrl } from "@/lib/portal-url"

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || "AD").trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function UserDropdown() {
  const { user, logout } = useAuthStore()
  const [isOpen, setIsOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const displayName = fixVietnameseEncoding(user?.name) || "Administrator"
  const initials = getInitials(displayName, user?.email)
  const showAvatar = Boolean(user?.avatar && !avatarFailed)

  useEffect(() => {
    setAvatarFailed(false)
  }, [user?.avatar])

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-1.5 text-left hover:bg-accent"
        aria-expanded={isOpen}
        aria-haspopup="menu"
      >
        {showAvatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user?.avatar}
            alt={displayName}
            onError={() => setAvatarFailed(true)}
            className="size-6 rounded-full object-cover ring-1 ring-border"
          />
        ) : (
          <span className="flex size-6 items-center justify-center rounded-full bg-primary/12 text-[11px] font-semibold text-primary">
            {initials}
          </span>
        )}
        <span className="hidden max-w-[120px] truncate text-xs font-medium text-foreground sm:inline">
          {displayName}
        </span>
        <ChevronDown
          className={`size-3.5 text-muted-foreground transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <div
        role="menu"
        className={`absolute right-0 z-50 mt-1.5 w-60 origin-top-right rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg transition-all ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
        inert={!isOpen}
      >
        <div className="border-b border-border px-2.5 py-2">
          <p className="truncate text-xs font-semibold text-foreground">
            {displayName}
          </p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
            {user?.email || "—"}
          </p>
        </div>

        <div className="space-y-0.5 py-1">
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Settings className="size-3.5" />
            <span>Account & Session</span>
          </Link>
          <Link
            href="/permissions"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <ShieldCheck className="size-3.5" />
            <span>IAM Permissions</span>
          </Link>
          <button
            type="button"
            role="menuitem"
            onClick={() => window.location.assign("/api/auth/login?prompt=select_account")}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <UsersRound className="size-3.5" />
            <span>Switch account</span>
          </button>
          <a
            href={getPortalBaseUrl()}
            target="_blank"
            rel="noreferrer"
            role="menuitem"
            onClick={() => setIsOpen(false)}
            className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="size-3.5" />
              <span>VNTEZ Portal</span>
            </span>
          </a>
        </div>

        <div className="border-t border-border pt-1">
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setIsOpen(false)
              await logout()
            }}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium text-destructive hover:bg-destructive/10"
          >
            <LogOut className="size-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )
}
