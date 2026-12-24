"use client";

import { AuthGuard } from "@workspace/auth/guard";
import { ConsoleShell } from "@/components/console/shell/shell";
import { ConsolePageHeader } from "@/components/console/page-header/page-header";
import { AnalyticsApplicationPicker } from "@/features/analytics/ui/analytics-application-picker";

export default function AnalyticsPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <div className="w-full min-w-0 space-y-5">
          <ConsolePageHeader title="Analytics" badge={<span>Applications</span>} />
          <p className="max-w-2xl text-sm text-muted-foreground">
            Choose an application to set up event collection and view its reports.
          </p>
          <AnalyticsApplicationPicker />
        </div>
      </ConsoleShell>
    </AuthGuard>
  );
}
