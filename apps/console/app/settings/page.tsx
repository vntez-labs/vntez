"use client"

import { AuthGuard } from "@workspace/auth/guard"
import { useAuthStore } from "@workspace/auth/store"
import { ConsoleShell } from "@/components/console/shell/shell"
import { IconLogout as LogOut, IconRefresh as RefreshCw } from "@workspace/ui/icons"
import { ProfileEditCard } from "../../features/settings/ui/profile-edit-card"

export default function SettingsPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <SettingsContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function SettingsContent() {
  const { logout, user } = useAuthStore()

  return (
    <div className="w-full min-w-0 space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Settings
      </h1>

      <ProfileEditCard />

      {/* Current Session */}
      <section className="grid grid-cols-1 gap-6 rounded-xl bg-[#f1f5f9] p-5 sm:p-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 dark:bg-white/[0.04]">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Session</h2>
        </div>

        <div className="space-y-4">
          <dl className="divide-y divide-border/70 text-xs">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Account</dt>
              <dd className="truncate font-mono font-medium text-foreground">
                {user?.email || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-muted-foreground">Protocol</dt>
              <dd className="font-mono font-medium text-foreground">
                OAuth 2.0 PKCE
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            <RefreshCw className="size-3.5 text-primary" />
            Sync session
          </button>
        </div>
      </section>

      {/* Sign Out */}
      <section className="grid grid-cols-1 items-center gap-4 rounded-xl bg-[#f1f5f9] p-5 sm:p-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10 dark:bg-white/[0.04]">
        <div>
          <h2 className="text-sm font-semibold text-destructive">Sign out</h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">
            Clears session cookies on this browser.
          </p>
          <button
            type="button"
            onClick={() => logout()}
            className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-red-100 px-3.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-200 dark:bg-red-500/20 dark:text-red-300 dark:hover:bg-red-500/30"
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </div>
      </section>
    </div>
  )
}
