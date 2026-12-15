"use client"

import React from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { useAuthStore } from "@workspace/auth/store"
import { ConsoleShell } from "@/components/console-shell"
import { ConsolePageHeader } from "@/components/console-page-header"
import { Button } from "@workspace/ui/components/button"
import { LogOut, RefreshCw } from "lucide-react"
import { ProfileEditCard } from "./components/profile-edit-card"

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
    <div className="w-full min-w-0 space-y-6">
      <ConsolePageHeader
        title="Settings"
      />

      <ProfileEditCard />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="console-panel flex flex-col justify-between p-5">
          <div className="space-y-4">
            <div>
              <h2>Current Session</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Administrative session issued by VNTEZ IAM
              </p>
            </div>

            <dl className="divide-y divide-border rounded-lg border border-border text-xs">
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <dt className="text-muted-foreground">Account</dt>
                <dd className="truncate font-mono font-medium text-foreground">
                  {user?.email || "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <dt className="text-muted-foreground">Protocol</dt>
                <dd className="font-mono font-medium text-foreground">
                  OAuth 2.0 PKCE
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 px-3 py-2.5">
                <dt className="text-muted-foreground">Validity</dt>
                <dd className="font-mono font-medium text-foreground">
                  Per IAM session policy
                </dd>
              </div>
            </dl>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="mt-5 h-9 w-full cursor-pointer gap-1.5 text-xs"
          >
            <RefreshCw className="size-3.5 text-primary" />
            <span>Sync session data</span>
          </Button>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-destructive/25 bg-card p-5">
          <div className="space-y-3">
            <div>
              <h2 className="text-destructive">Sign Out</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Terminate your current console session
              </p>
            </div>

            <p className="rounded-lg bg-destructive/8 p-3 text-xs leading-relaxed text-destructive">
              Signing out clears all HTTP-only session cookies from your
              browser. You will need to authenticate again via VNTEZ IAM to
              regain access.
            </p>
          </div>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => logout()}
            className="mt-5 h-9 w-full cursor-pointer gap-2 text-xs font-medium"
          >
            <LogOut className="size-3.5" />
            <span>Sign out of VNTEZ Console</span>
          </Button>
        </section>
      </div>
    </div>
  )
}
