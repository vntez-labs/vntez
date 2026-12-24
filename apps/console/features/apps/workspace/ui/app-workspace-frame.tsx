"use client";

import { useEffect, type ReactNode } from "react";
import { useSelectedLayoutSegment } from "next/navigation";
import { IconAlertCircle } from "@workspace/ui/icons";
import { AuthGuard } from "@workspace/auth/guard";
import { ConsoleShell } from "@/components/console/shell/shell";
import { useSaveShortcut, useUnsavedChangesGuard } from "@/lib/keyboard-utils";
import { APP_WORKSPACE_TABS } from "../model/app-navigation";
import { useAppWorkspaceStore } from "../model/app-workspace-store";
import { WorkspaceHeader } from "./workspace-tabs-nav";
import { WorkspaceNavigation } from "./workspace-navigation";

export function AppWorkspaceFrame({ appId, children }: { appId: string; children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const activeTab = APP_WORKSPACE_TABS.find((tab) => tab.id === segment)?.id ?? "general";
  const {
    app,
    isLoading,
    isSaving,
    isDirty,
    errorMessage,
    fetchApp,
    saveChanges,
  } = useAppWorkspaceStore();

  useEffect(() => {
    if (appId) void fetchApp(appId);
  }, [appId, fetchApp]);

  useUnsavedChangesGuard(isDirty);
  useSaveShortcut({ enabled: isDirty && !isSaving, onSave: () => void saveChanges() });

  return (
    <AuthGuard>
      <ConsoleShell>
        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            <span className="animate-pulse">Loading workspace…</span>
          </div>
        ) : errorMessage && !app ? (
          <div className="space-y-2 py-12 text-center">
            <IconAlertCircle className="mx-auto size-7 text-destructive" aria-hidden="true" />
            <h2 className="text-base font-semibold text-foreground">Application not found</h2>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
          </div>
        ) : app ? (
          <div className="w-full min-w-0 space-y-3">
            <WorkspaceHeader activeTab={activeTab} />
            <WorkspaceNavigation appId={app.id} activeTab={activeTab} />
            <div className="min-w-0">{children}</div>
          </div>
        ) : null}
      </ConsoleShell>
    </AuthGuard>
  );
}
