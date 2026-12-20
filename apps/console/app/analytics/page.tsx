"use client";

import { AuthGuard } from "@workspace/auth/guard";
import { ConsoleShell } from "@/components/console/shell/shell";
import { ConsolePageHeader } from "@/components/console/page-header/page-header";
import { AnalyticsSetup } from "@/features/analytics/ui/analytics-setup";

export default function AnalyticsPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <div className="w-full min-w-0 space-y-5">
          <ConsolePageHeader title="Analytics" badge={<span>Project setup</span>} />
          <AnalyticsSetup />
        </div>
      </ConsoleShell>
    </AuthGuard>
  );
}
