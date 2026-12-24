"use client";

import { useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { IconAlertCircle, IconCheck, IconClock, IconPower, IconSparkles } from "@workspace/ui/icons";
import { Button } from "@workspace/ui/components/button";
import { Skeleton } from "@workspace/ui/components/skeleton";
import { toast } from "@workspace/ui/components/toaster";
import { api } from "@workspace/ui/lib/api-client";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";
import { useAppWorkspaceStore } from "../../model/app-workspace-store";
import { JsonCodeEditor } from "@/components/editors/json-code-editor";
import { useUnsavedChangesGuard } from "@/lib/keyboard-utils";
import { RemoteConfigInspector } from "./remote-config/remote-config-inspector";

type Environment = "development" | "staging" | "production";
interface VersionSummary {
  id: number;
  environment: Environment;
  is_enabled: boolean;
  created_at: string;
}
interface RemoteConfigWorkspaceResponse {
  app_id: string;
  name: string;
  environment: Environment;
  enabled: boolean;
  version: number;
  remote_config: Record<string, unknown>;
  history: VersionSummary[];
  versioning_available: boolean;
}

const ENVIRONMENTS: { value: Environment; label: string }[] = [
  { value: "development", label: "Development" },
  { value: "staging", label: "Staging" },
  { value: "production", label: "Production" },
];

export function RemoteConfigTab() {
  const app = useAppWorkspaceStore((state) => state.app);
  const [environment, setEnvironment] = useState<Environment>("production");
  const [jsonText, setJsonText] = useState("{}");
  const [enabled, setEnabled] = useState(false);
  const [splitPercent, setSplitPercent] = useState(62);
  const containerRef = useRef<HTMLDivElement>(null);
  const queryKey = ["remote-config", app?.id, environment];
  const result = useQuery({
    queryKey,
    queryFn: () => api.get<RemoteConfigWorkspaceResponse>(
      `/api/apps/${encodeURIComponent(app?.id || "")}/remote-config?environment=${environment}`,
    ),
    enabled: Boolean(app?.id),
  });
  const currentConfig = result.data?.remote_config || {};
  const parsed = useMemo(() => {
    try {
      const value = JSON.parse(jsonText);
      return value && typeof value === "object" && !Array.isArray(value)
        ? { data: value as Record<string, unknown>, error: null }
        : { data: null, error: "Config must be a JSON object." };
    } catch (error) {
      return { data: null, error: error instanceof Error ? error.message : "Invalid JSON." };
    }
  }, [jsonText]);
  const changed = Boolean(
    parsed.data && (JSON.stringify(parsed.data) !== JSON.stringify(currentConfig) || enabled !== result.data?.enabled),
  );

  useEffect(() => {
    setJsonText(JSON.stringify(currentConfig, null, 2));
    setEnabled(Boolean(result.data?.enabled));
  }, [environment, result.data?.version, result.data?.remote_config, result.data?.enabled]);

  const publish = async () => {
    if (!app || !parsed.data) return;
    try {
      await api.put(`/api/apps/${encodeURIComponent(app.id)}/remote-config`, {
        environment,
        config: parsed.data,
        enabled,
      });
      await result.refetch();
      toast.success(`Published ${environment} Remote Config`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not publish Remote Config");
    }
  };

  const restore = async (version: number) => {
    if (!app || !confirm(`Restore version ${version} to ${environment}? This creates a new version.`)) return;
    try {
      await api.post(`/api/apps/${encodeURIComponent(app.id)}/remote-config`, { environment, version });
      await result.refetch();
      toast.success(`Restored version ${version}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not restore this version");
    }
  };

  useUnsavedChangesGuard(changed);

  if (!app) return null;
  if (result.isLoading) return <Skeleton className="h-[560px] w-full rounded-xl" />;
  if (result.isError || !result.data) {
    return (
      <section className="console-panel rounded-xl border border-border/80 p-6" role="alert">
        <h2 className="text-base font-semibold text-foreground">Remote Config could not load</h2>
        <p className="mt-2 text-sm text-muted-foreground">{result.error instanceof Error ? result.error.message : "Try again."}</p>
        <Button className="mt-4" size="sm" variant="outline" onClick={() => void result.refetch()}>Retry</Button>
      </section>
    );
  }

  const endpoint = `${PUBLIC_CONFIG.urls.iamApi}/api/remote-config/${encodeURIComponent(app.id)}${environment === "production" ? "" : `?environment=${environment}`}`;
  const history = result.data.history;

  return (
    <div className="space-y-5">
      <section className="console-panel rounded-xl border border-border/80 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Remote Config</h2>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">Keep development, staging, and production values separate. Each publish creates a version that you can restore.</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-foreground">
            <span>Environment</span>
            <select
              value={environment}
              onChange={(event) => setEnvironment(event.target.value as Environment)}
              className="h-9 rounded-md border border-border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {ENVIRONMENTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
        </div>
        {!result.data.versioning_available && (
          <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2.5 text-sm text-amber-800 dark:text-amber-300">
            Apply the Remote Config environment migration to enable environments, version history, and rollback.
          </p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="console-status" data-tone={enabled ? "success" : "neutral"}>{enabled ? "Enabled" : "Disabled"}</span>
            <span>Current version {result.data.version || "legacy"}</span>
            <span>·</span>
            <span>{history.length} saved versions</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" onClick={() => setEnabled((value) => !value)}>
              <IconPower className="size-4" aria-hidden="true" />
              {enabled ? "Disable" : "Enable"}
            </Button>
            <Button type="button" size="sm" variant="outline" disabled={!parsed.data} onClick={() => parsed.data && setJsonText(JSON.stringify(parsed.data, null, 2))}>
              <IconSparkles className="size-4" aria-hidden="true" /> Format JSON
            </Button>
            <Button type="button" size="sm" disabled={!changed || !parsed.data || !result.data.versioning_available} onClick={() => void publish()}>
              Publish version
            </Button>
          </div>
        </div>
        <div className="mt-3 flex min-h-5 items-center gap-2 text-sm">
          {parsed.error ? <><IconAlertCircle className="size-4 text-destructive" /><span className="text-destructive">{parsed.error}</span></> : <><IconCheck className="size-4 text-emerald-600" /><span className="text-muted-foreground">JSON is valid</span></>}
        </div>
      </section>

      <div ref={containerRef} className="console-panel flex min-h-[600px] flex-col overflow-hidden rounded-xl border border-border/80 shadow-sm lg:flex-row">
        <div style={{ width: `${splitPercent}%` }} className="min-h-[420px] w-full flex-1 lg:w-auto lg:flex-none">
          <JsonCodeEditor value={jsonText} onChange={setJsonText} minHeight="600px" borderless />
        </div>
        <div role="separator" aria-label="Resize config editor" aria-orientation="vertical" onMouseDown={(event) => startResize(event, containerRef.current, setSplitPercent)} className="hidden w-px cursor-col-resize bg-border hover:w-0.5 hover:bg-primary/60 lg:block" />
        <div className="min-h-[250px] flex-1 border-t border-border lg:border-t-0">
          <RemoteConfigInspector appId={app.id} environment={environment} endpointUrl={endpoint} />
        </div>
      </div>

      <section className="console-panel rounded-xl border border-border/80 shadow-sm">
        <header className="border-b border-border/80 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-foreground">Version history</h2>
          <p className="mt-1 text-sm text-muted-foreground">Restore a prior version to publish its values as a new version.</p>
        </header>
        {history.length ? (
          <ol className="divide-y divide-border/80">
            {history.map((version) => (
              <li key={version.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                  <IconClock className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">Version {version.id}{version.id === result.data.version ? " · Current" : ""}</p>
                    <p className="text-sm text-muted-foreground">{new Date(version.created_at).toLocaleString()} · {version.is_enabled ? "Enabled" : "Disabled"}</p>
                  </div>
                </div>
                {version.id !== result.data.version && (
                  <Button size="sm" variant="outline" onClick={() => void restore(version.id)}>Restore</Button>
                )}
              </li>
            ))}
          </ol>
        ) : <p className="px-5 py-8 text-center text-sm text-muted-foreground">Publish the first version to start a history.</p>}
      </section>
    </div>
  );
}

function startResize(event: ReactMouseEvent, container: HTMLDivElement | null, setSplitPercent: (value: number) => void) {
  event.preventDefault();
  if (!container) return;
  const onMove = (moveEvent: MouseEvent) => {
    const rect = container.getBoundingClientRect();
    const next = ((moveEvent.clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.min(75, Math.max(40, next)));
  };
  const onUp = () => {
    window.removeEventListener("mousemove", onMove);
    window.removeEventListener("mouseup", onUp);
  };
  window.addEventListener("mousemove", onMove);
  window.addEventListener("mouseup", onUp);
}
