"use client"

import React from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { useAuthStore } from "@workspace/auth/store"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { Button } from "@workspace/ui/components/button"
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
    <div className="w-full max-w-5xl min-w-0 space-y-6">
      <ConsolePageHeader title="Settings" />

      <div className="divide-y divide-border border-t border-border">
        <ProfileEditCard />

        {/* Current Session */}
        <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-foreground">
              Current Session
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Administrative session issued by VNTEZ IAM.
            </p>
          </div>

          <div className="space-y-4 lg:col-span-8">
            <dl className="divide-y divide-border text-xs">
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
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-muted-foreground">Validity</dt>
                <dd className="font-mono font-medium text-foreground">
                  Per IAM session policy
                </dd>
              </div>
            </dl>

            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}
              className="h-8 cursor-pointer gap-1.5 text-xs"
            >
              <RefreshCw className="size-3.5 text-primary" />
              <span>Sync session data</span>
            </Button>
          </div>
        </section>

        {/* Sign Out */}
        <section className="grid grid-cols-1 items-center gap-6 py-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-destructive">Sign Out</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Terminate your current console session.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-8">
            <p className="max-w-md text-xs text-muted-foreground">
              Clears HTTP-only session cookies from this browser. You will need
              to sign in again via VNTEZ IAM.
            </p>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => logout()}
              className="h-8 shrink-0 cursor-pointer gap-1.5 text-xs"
            >
              <LogOut className="size-3.5" />
              <span>Sign out</span>
            </Button>
          </div>
        </section>
      </div>
    </div>
  )
}
