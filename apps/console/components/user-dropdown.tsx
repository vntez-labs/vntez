"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { useAuthStore } from "@workspace/auth/store"
import { fixVietnameseEncoding } from "@workspace/auth/encoding"
import {
  LogOut,
  Settings,
  Users,
  ChevronDown,
  ShieldCheck,
  KeyRound,
  HardDrive,
  Send,
  Database,
} from "lucide-react"

export function UserDropdown() {
  const { user, logout } = useAuthStore()
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside)
      document.addEventListener("keydown", handleKeyDown)
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [isOpen])

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Button Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex cursor-pointer items-center gap-2 rounded-full border-0 p-1 pr-2.5 pl-1.5 transition-colors hover:bg-muted"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {user?.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.avatar}
            alt={user.name || "User Avatar"}
            className="h-8 w-8 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
            {user?.name ? user.name.slice(0, 2).toUpperCase() : "AD"}
          </div>
        )}
        <span className="hidden max-w-[120px] truncate text-xs font-semibold text-foreground sm:inline-block">
          {fixVietnameseEncoding(user?.name) || "Administrator"}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu with bidirectional IN & OUT animation */}
      <div
        className={`absolute right-0 z-50 mt-2 w-64 origin-top-right rounded-2xl border border-border bg-card p-1.5 shadow-xl transition-all duration-150 ease-out ${
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none -translate-y-1 scale-95 opacity-0"
        }`}
        inert={!isOpen}
      >
        {/* User Profile Header */}
        <div className="border-b border-border px-3.5 py-2.5">
          <p className="truncate text-xs font-bold text-foreground">
            {fixVietnameseEncoding(user?.name) || "Administrator"}
          </p>
          <p className="mt-0.5 truncate font-mono text-[11px] text-muted-foreground">
            {user?.email || "admin@vntez.com"}
          </p>
        </div>

        {/* Menu Items */}
        <div className="space-y-0.5 py-1">
          <Link
            href="/database"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Database className="h-4 w-4 text-primary" />
            <span>Supabase Database</span>
          </Link>

          <Link
            href="/permissions"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <KeyRound className="h-4 w-4" />
            <span>Permissions Matrix</span>
          </Link>

          <Link
            href="/storage"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <HardDrive className="h-4 w-4" />
            <span>R2 Storage & Uploads</span>
          </Link>

          <Link
            href="/telebot"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Send className="h-4 w-4" />
            <span>TeleBot Subscribers</span>
          </Link>

          <Link
            href="/clients"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>OAuth Clients</span>
          </Link>

          <Link
            href="/users"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Users className="h-4 w-4" />
            <span>User Management</span>
          </Link>

          <Link
            href="/settings"
            onClick={() => setIsOpen(false)}
            className="flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Settings className="h-4 w-4" />
            <span>System Settings</span>
          </Link>
        </div>

        {/* Logout Section */}
        <div className="border-t border-border pt-1">
          <button
            type="button"
            onClick={async () => {
              setIsOpen(false)
              await logout()
              await useAuthStore.getState().logout()
            }}
            className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  )
}
