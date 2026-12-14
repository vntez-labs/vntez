"use client"

import { ConsolePageHeader } from "@/components/console-page-header"

import React from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { useAuthStore } from "@workspace/auth/store"
import { ConsoleShell } from "@/components/console-shell"
import { Button } from "@workspace/ui/components/button"
import {
  Settings,
  LogOut,
  ShieldAlert,
  Database,
  RefreshCw,
} from "lucide-react"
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
    <div className="w-full max-w-4xl min-w-0 space-y-8">
      <ConsolePageHeader
        title="System Settings"
        description="Manage your profile and active session."
      />

      {/* Profile Update Card */}
      <ProfileEditCard />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Session Card */}
        <div className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-xs">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-base font-bold text-foreground">
              <Database className="h-4 w-4 text-cyan-500" />
              Current Session
            </h3>
            <p className="text-xs text-muted-foreground">
              Administrative session details issued by VNTEZ IAM
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
              <span className="text-muted-foreground">Account:</span>
              <span className="font-semibold text-foreground">
                {user?.email || "—"}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
              <span className="text-muted-foreground">Session type:</span>
              <span className="font-semibold text-foreground">
                VNTEZ IAM SSO (PKCE)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-muted/50 px-3 py-2">
              <span className="text-muted-foreground">Validity:</span>
              <span className="font-semibold text-foreground">
                Per IAM session policy
              </span>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="h-9 w-full cursor-pointer gap-1.5 rounded-xl text-xs text-foreground shadow-xs"
          >
            <RefreshCw className="h-3.5 w-3.5 text-primary" />
            Sync session data
          </Button>
        </div>

        {/* Danger Zone Card */}
        <div className="space-y-5 rounded-2xl border border-destructive/20 bg-white p-6 shadow-xs dark:bg-card">
          <div className="space-y-1">
            <h3 className="flex items-center gap-2 text-base font-bold text-destructive">
              <ShieldAlert className="h-4 w-4" />
              Danger Zone
            </h3>
            <p className="text-xs text-muted-foreground">
              Actions that terminate your session and revoke access
            </p>
          </div>

          <div className="rounded-xl bg-destructive/5 p-3.5 text-xs leading-relaxed text-destructive/90">
            When you sign out, all HTTP-only cookies containing tokens and
            authentication sessions will be cleared from your browser. You will
            need to sign in again via VNTEZ IAM to continue accessing the console.
          </div>

          <Button
            variant="destructive"
            size="sm"
            onClick={() => logout()}
            className="h-9 w-full cursor-pointer gap-2 rounded-xl border-0 text-xs font-semibold shadow-xs"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out of VNTEZ Console
          </Button>
        </div>
      </div>
    </div>
  )
}
