"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@workspace/ui/components/button";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { api } from "@workspace/ui/lib/api-client";
import type { AppItem } from "@workspace/ui/lib/content-types";
import { AppRegistryLogo } from "@/features/dashboard/ui/app-registry-logo";
import { queryKeys } from "@/lib/query-keys";

interface AppsResponse {
  apps: AppItem[];
}

export function AnalyticsApplicationPicker() {
  const apps = useQuery({
    queryKey: queryKeys.apps.list,
    queryFn: async ({ signal }) => {
      const response = await api.get<AppsResponse>("/api/apps", { signal, silent: true });
      return Array.isArray(response.apps) ? response.apps : [];
    },
  });

  if (apps.isLoading) {
    return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((item) => <Skeleton key={item} className="h-24 rounded-xl" />)}</div>;
  }

  if (apps.isError) {
    return (
      <section className="console-panel rounded-xl border border-border/80 p-5" role="alert">
        <p className="text-sm text-muted-foreground">Could not load applications.</p>
        <Button className="mt-3" size="sm" variant="outline" onClick={() => void apps.refetch()}>Retry</Button>
      </section>
    );
  }

  if (!apps.data?.length) {
    return <p className="console-panel rounded-xl border border-border/80 p-5 text-sm text-muted-foreground">Create an application before setting up Analytics.</p>;
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {apps.data.map((app) => (
        <Link
          key={app.id}
          href={`/apps/${encodeURIComponent(app.id)}/analytics`}
          className="console-panel flex min-w-0 items-center gap-3 rounded-xl border border-border/80 p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <AppRegistryLogo name={app.name} url={app.avatarUrl} size="md" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-foreground">{app.name}</span>
            <span className="mt-0.5 block truncate font-mono text-xs text-muted-foreground">{app.id}</span>
          </span>
          <span className="shrink-0 text-xs font-medium text-primary">Open</span>
        </Link>
      ))}
    </div>
  );
}
