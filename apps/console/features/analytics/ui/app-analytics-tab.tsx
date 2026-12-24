"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { IconCheck, IconCopy, IconRefresh } from "@workspace/ui/icons";
import { Button } from "@workspace/ui/components/button";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { toast } from "@workspace/ui/components/toaster";
import { api } from "@workspace/ui/lib/api-client";
import { useAppWorkspaceStore } from "@/features/apps/workspace/model/app-workspace-store";
import type {
  AppAnalyticsKeyResponse,
  AppAnalyticsProject,
  AppAnalyticsRetentionRow,
  AppAnalyticsResponse,
} from "../model/types";
import { AppAnalyticsTables } from "./app-analytics-tables";
import { AppAnalyticsTimeseries } from "./app-analytics-timeseries";

const RANGE_OPTIONS = ["7", "30", "90"] as const;

export function AppAnalyticsTab() {
  const app = useAppWorkspaceStore((state) => state.app);
  if (!app) return null;
  return <AppAnalyticsDashboard appId={app.id} appName={app.name} />;
}

function AppAnalyticsDashboard({ appId, appName }: { appId: string; appName: string }) {
  const queryClient = useQueryClient();
  const [days, setDays] = useState<(typeof RANGE_OPTIONS)[number]>("30");
  const [oneTimeKey, setOneTimeKey] = useState<string | null>(null);
  const queryKey = ["app-analytics", appId, days];
  const analytics = useQuery({
    queryKey,
    queryFn: () => api.get<AppAnalyticsResponse>(`/api/apps/${encodeURIComponent(appId)}/analytics?days=${days}`),
  });
  const createProject = useMutation({
    mutationFn: () => api.post<{ project: AppAnalyticsProject }>(
      `/api/apps/${encodeURIComponent(appId)}/analytics`,
      { action: "create_project", timezone: "Asia/Ho_Chi_Minh" },
    ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["app-analytics", appId] });
      toast.success("Analytics is ready for this app");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not create analytics project"),
  });
  const createKey = useMutation({
    mutationFn: () => api.post<AppAnalyticsKeyResponse>(
      `/api/apps/${encodeURIComponent(appId)}/analytics`,
      { action: "create_key" },
    ),
    onSuccess: async (result) => {
      setOneTimeKey(result.key.key);
      await queryClient.invalidateQueries({ queryKey: ["app-analytics", appId] });
      toast.success("Collection key created. Copy it now.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Could not create collection key"),
  });

  if (analytics.isLoading) return <Skeleton className="h-[460px] w-full rounded-xl" />;
  if (analytics.isError || !analytics.data) {
    return (
      <section className="console-panel rounded-xl border border-border/80 p-6 shadow-sm" role="alert">
        <h2 className="text-base font-semibold text-foreground">Analytics could not load</h2>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          {analytics.error instanceof Error ? analytics.error.message : "Check the Analytics Worker and report database migration, then retry."}
        </p>
        <Button className="mt-4" size="sm" variant="outline" onClick={() => void analytics.refetch()}>
          <IconRefresh className="size-4" aria-hidden="true" />
          Retry
        </Button>
      </section>
    );
  }

  const { project, reports, keys } = analytics.data;
  if (!project) {
    return (
      <section className="console-panel rounded-xl border border-border/80 p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-primary">Analytics for {appName}</p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-foreground">Start collecting app activity</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Create one Analytics project for this app. Console will then issue a public collection key for the SDK integration.
        </p>
        <Button className="mt-5" disabled={createProject.isPending} onClick={() => createProject.mutate()}>
          {createProject.isPending ? "Setting up…" : "Set up Analytics"}
        </Button>
      </section>
    );
  }

  const activeKey = keys.find((key) => !key.revoked_at && (!key.expires_at || new Date(key.expires_at).getTime() > Date.now()));
  const overview = reports?.overview;
  return (
    <div className="space-y-5">
      <section className="console-panel flex flex-wrap items-start justify-between gap-5 rounded-xl border border-border/80 p-5 shadow-sm sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">{project.name}</h2>
            <span className="console-status" data-tone={project.status === "active" ? "success" : "warning"}>
              {project.status === "active" ? "Collecting" : "Disabled"}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">Project ID <code className="ml-1 font-mono text-base text-foreground">{project.id}</code></p>
          <p className="mt-1 text-sm text-muted-foreground">Project timezone: {project.timezone}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="app-analytics-range">Date range</label>
          <select
            id="app-analytics-range"
            value={days}
            onChange={(event) => setDays(event.target.value as (typeof RANGE_OPTIONS)[number])}
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          {!activeKey && (
            <Button size="sm" disabled={createKey.isPending} onClick={() => createKey.mutate()}>
              {createKey.isPending ? "Creating key…" : "Create collection key"}
            </Button>
          )}
        </div>
      </section>

      {oneTimeKey && <OneTimeKey value={oneTimeKey} onDismiss={() => setOneTimeKey(null)} />}
      {activeKey && (
        <p className="px-1 text-sm text-muted-foreground">
          Active collection key: <code className="font-mono text-base text-foreground">{activeKey.key_prefix}</code>. The full key is only shown once when created.
        </p>
      )}

      {overview ? (
        <section className="console-panel rounded-xl border border-border/80 shadow-sm">
          <div className="border-b border-border/80 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-foreground">Overview</h2>
            <p className="mt-1 text-sm text-muted-foreground">Recorded activity in this app during the selected period.</p>
          </div>
          <dl className="grid grid-cols-2 divide-y divide-border/80 sm:grid-cols-3 sm:divide-y-0 lg:grid-cols-5">
            <OverviewMetric label="Unique visitors" value={formatCount(overview.unique_visitors)} />
            <OverviewMetric label="Sessions" value={formatCount(overview.sessions)} />
            <OverviewMetric label="Page views" value={formatCount(overview.page_views)} />
            <OverviewMetric label="Events" value={formatCount(overview.events)} />
            <OverviewMetric label="Engagement rate" value={formatRate(overview.engagement_rate)} />
          </dl>
          <div className="grid grid-cols-2 divide-y divide-border/80 border-t border-border/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <DetailMetric label="DAU / WAU / MAU" value={`${formatCount(overview.dau)} / ${formatCount(overview.wau)} / ${formatCount(overview.mau)}`} />
            <DetailMetric label="New / returning" value={`${formatCount(overview.new_visitors)} / ${formatCount(overview.returning_visitors)}`} />
            <DetailMetric label="Bounce rate" value={formatRate(overview.bounce_rate)} />
            <DetailMetric label="Avg. session" value={formatDuration(overview.average_session_duration_seconds)} />
          </div>
          <div className="grid grid-cols-1 divide-y divide-border/80 border-t border-border/80 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <DetailMetric label="Visitor growth" value={formatRate(overview.visitor_growth_rate)} />
            <DetailMetric label="Stickiness" value={formatRate(overview.stickiness)} />
            <DetailMetric label="Pages per session" value={formatOptionalDecimal(overview.pages_per_session)} />
          </div>
        </section>
      ) : (
        <section className="console-panel rounded-xl border border-border/80 px-5 py-4 text-sm text-muted-foreground shadow-sm">
          Analytics project is ready. Create a collection key and integrate the SDK to start seeing reports.
        </section>
      )}

      {reports && (
        <>
          <AppAnalyticsTimeseries data={reports.timeseries} />
          <AppAnalyticsTables pages={reports.pages} events={reports.events} />
          <RetentionTable rows={reports.retention} />
        </>
      )}
    </div>
  );
}

function OverviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-5 py-4 sm:px-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1.5 font-display text-2xl font-semibold tabular-nums tracking-tight text-foreground">{value}</dd>
    </div>
  );
}

function DetailMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 px-5 py-3.5 sm:px-6">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium tabular-nums text-foreground">{value}</dd>
    </div>
  );
}

function RetentionTable({ rows }: { rows: AppAnalyticsRetentionRow[] }) {
  return (
    <section className="console-panel rounded-xl border border-border/80 shadow-sm">
      <header className="border-b border-border/80 px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-foreground">Retention</h2>
        <p className="mt-1 text-sm text-muted-foreground">Visitors who returned exactly 1, 7, or 30 days after their first visit.</p>
      </header>
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr><th scope="col">Cohort date</th><th scope="col">Visitors</th><th scope="col">D1</th><th scope="col">D7</th><th scope="col">D30</th></tr></thead>
            <tbody>{rows.slice(0, 12).map((row, index) => (
              <tr key={`${row.cohort_date}-${index}`}>
                <td className="font-medium text-foreground">{row.cohort_date}</td>
                <td className="tabular-nums text-muted-foreground">{formatOptionalCount(row.cohort_size)}</td>
                <td className="tabular-nums text-muted-foreground">{formatOptionalRate(row.d1_rate)}</td>
                <td className="tabular-nums text-muted-foreground">{formatOptionalRate(row.d7_rate)}</td>
                <td className="tabular-nums text-muted-foreground">{formatOptionalRate(row.d30_rate)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      ) : <p className="px-5 py-8 text-center text-sm text-muted-foreground">Retention cohorts appear after visitors return.</p>}
    </section>
  );
}

function OneTimeKey({ value, onDismiss }: { value: string; onDismiss: () => void }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
  };
  return (
    <section className="rounded-xl border border-amber-500/40 bg-amber-500/5 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Copy your collection key</h3>
          <p className="mt-1 text-sm text-muted-foreground">It will not be shown again after you leave this page.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onDismiss}>Dismiss</Button>
      </div>
      <div className="mt-3 flex gap-2">
        <code className="min-w-0 flex-1 break-all rounded-lg bg-background px-3 py-2 font-mono text-base text-foreground">{value}</code>
        <Button type="button" variant="outline" size="sm" onClick={() => void copy()}>
          {copied ? <IconCheck className="size-4" /> : <IconCopy className="size-4" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </section>
  );
}

function formatCount(value: number) {
  return new Intl.NumberFormat().format(value);
}

function formatRate(value: number | null) {
  return value === null ? "—" : new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 }).format(value);
}

function formatOptionalRate(value: number | null) {
  return typeof value === "number" ? formatRate(value) : "—";
}

function formatOptionalCount(value: number | null) {
  return typeof value === "number" ? formatCount(value) : "—";
}

function formatOptionalDecimal(value: number | null) {
  return value === null ? "—" : new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}

function formatDuration(value: number | null) {
  if (value === null) return "—";
  if (value < 60) return `${Math.round(value)} sec`;
  return `${Math.floor(value / 60)} min ${Math.round(value % 60)} sec`;
}
