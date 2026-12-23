"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@workspace/ui/components/button";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { toast } from "@workspace/ui/components/toaster";
import { ApiError, api } from "@workspace/ui/lib/api-client";
import type { AnalyticsCreateResponse, AnalyticsProjectResponse } from "../model/types";
import { AnalyticsCreateForm } from "./analytics-create-form";
import { AnalyticsSnippet } from "./analytics-snippet";

const PROJECT_QUERY_KEY = ["analytics", "project"];

export function AnalyticsSetup() {
  const queryClient = useQueryClient();
  const [oneTimeKey, setOneTimeKey] = useState<string | null>(null);
  const projectQuery = useQuery({
    queryKey: PROJECT_QUERY_KEY,
    queryFn: () => api.get<AnalyticsProjectResponse>("/api/analytics/project"),
  });
  const createProject = useMutation({
    mutationFn: (input: { name: string; timezone: string }) =>
      api.post<AnalyticsCreateResponse>("/api/analytics/project", input),
    onSuccess: async (result) => {
      setOneTimeKey(result.key);
      await queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEY });
      toast.success("Analytics project created");
    },
  });
  const createKey = useMutation({
    mutationFn: () => api.post<AnalyticsCreateResponse>("/api/analytics/project/key"),
    onSuccess: async (result) => {
      setOneTimeKey(result.key);
      await queryClient.invalidateQueries({ queryKey: PROJECT_QUERY_KEY });
      toast.success("A new public project key is ready");
    },
  });

  if (projectQuery.isLoading) return <Skeleton className="h-64 w-full rounded-xl" />;
  if (projectQuery.isError) {
    const missingPermission =
      projectQuery.error instanceof ApiError && projectQuery.error.status === 403;
    return (
      <div className="console-panel p-5" role="alert">
        <p className="font-medium">Could not load Analytics setup.</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {missingPermission
            ? "Assign analytics:read and analytics:write to your role for this Console application in IAM, then retry."
            : projectQuery.error instanceof Error
              ? projectQuery.error.message
              : "Check the IAM permissions and Analytics service status, then retry."}
        </p>
        <Button className="mt-4" size="sm" variant="outline" onClick={() => void projectQuery.refetch()}>Retry</Button>
      </div>
    );
  }

  const data = projectQuery.data;
  if (!data) return <Skeleton className="h-64 w-full rounded-xl" />;
  const project = data.project;
  const currentKey = oneTimeKey;

  return (
    <div className="w-full min-w-0 space-y-5">
      {project ? (
        <section className="console-panel flex flex-wrap items-start justify-between gap-4 p-5">
          <div>
            <h2 className="console-panel-heading">{project.name}</h2>
            <dl className="mt-3 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
              <div><dt className="text-xs text-muted-foreground">Application ID</dt><dd className="mt-0.5 font-mono">{project.app_id}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Timezone</dt><dd className="mt-0.5">{project.timezone}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Status</dt><dd className="mt-0.5 capitalize">{project.status}</dd></div>
            </dl>
          </div>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">One project per IAM app</span>
        </section>
      ) : (
        <AnalyticsCreateForm pending={createProject.isPending} onCreate={(input) => createProject.mutate(input)} />
      )}

      {project && (
        <AnalyticsSnippet
          projectKey={currentKey}
          onGenerateKey={() => createKey.mutate()}
          generating={createKey.isPending}
        />
      )}

      {project && !currentKey && data.keys.length > 0 && (
        <p className="text-xs text-muted-foreground">
          Active key prefix: <code>{data.keys.find((key) => !key.revoked_at)?.key_prefix ?? "none"}</code>. The full value is hidden after its first display.
        </p>
      )}
    </div>
  );
}
