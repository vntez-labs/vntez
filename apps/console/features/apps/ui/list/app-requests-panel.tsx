"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@workspace/ui/components/button";
import { api } from "@workspace/ui/lib/api-client";
import { toast } from "@workspace/ui/components/toaster";
import type { ClientRequestRecord } from "@/features/apps/model/client-requests-types";

interface RequestsResponse { success: boolean; requests: ClientRequestRecord[] }
interface ReviewResponse { success: boolean; clientSecret?: string; secretPrefix?: string; request?: ClientRequestRecord }

export function AppRequestsPanel() {
  const client = useQueryClient();
  const [oneTimeSecret, setOneTimeSecret] = useState<{ secret: string; prefix: string } | null>(null);
  const requestsQuery = useQuery({
    queryKey: ["app-requests", "pending"],
    queryFn: () => api.get<RequestsResponse>("/api/apps/requests"),
  });
  const review = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "rejected" }) =>
      api.patch<ReviewResponse>(`/api/apps/requests/${encodeURIComponent(id)}`, { status }),
    onSuccess: async (result, variables) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: ["app-requests", "pending"] }),
        client.invalidateQueries({ queryKey: ["apps"] }),
      ]);
      if (variables.status === "active" && result.clientSecret) {
        setOneTimeSecret({ secret: result.clientSecret, prefix: result.secretPrefix || "" });
      }
      else toast.success("Application request rejected");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Review failed"),
  });

  const requests = requestsQuery.data?.requests || [];
  if (requestsQuery.isError || requests.length === 0) return null;

  return (
    <section className="console-panel space-y-3 p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">Pending app submissions</h2>
        <span className="rounded-full bg-amber-500/10 px-2 py-1 text-xs text-amber-700">{requests.length} pending</span>
      </div>
      <div className="divide-y divide-border">
        {requests.map((request) => (
          <article key={request.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0 space-y-1">
              <p className="font-medium">{request.project_name} <code className="text-xs text-muted-foreground">{request.id}</code></p>
              <p className="text-xs text-muted-foreground">{request.applicant_email} · {request.project_website || "No homepage"}</p>
              <p className="max-w-3xl text-xs text-muted-foreground">{request.project_idea}</p>
              <p className="break-all font-mono text-[11px] text-muted-foreground">{request.requested_redirect_uris.join(", ")}</p>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={review.isPending} onClick={() => review.mutate({ id: request.id, status: "rejected" })}>Reject</Button>
              <Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ id: request.id, status: "active" })}>Approve</Button>
            </div>
          </article>
        ))}
      </div>
      {oneTimeSecret && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg space-y-3 rounded-xl border border-border bg-background p-5 shadow-xl">
            <h3 className="font-semibold">Application approved</h3>
            <p className="text-sm text-muted-foreground">Copy this client secret now. It will not be shown again.</p>
            <p className="text-xs text-muted-foreground">Stored prefix: <code>{oneTimeSecret.prefix}</code></p>
            <code className="block break-all rounded-lg bg-secondary p-3 text-xs">{oneTimeSecret.secret}</code>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(oneTimeSecret.secret).then(() => toast.success("Secret copied"))}>Copy secret</Button>
              <Button size="sm" onClick={() => setOneTimeSecret(null)}>Done</Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
