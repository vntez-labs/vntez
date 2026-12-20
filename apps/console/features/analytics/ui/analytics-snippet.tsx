"use client";

import { Button } from "@workspace/ui/components/button";
import { toast } from "@workspace/ui/components/toaster";
import { ANALYTICS_ENDPOINT } from "@/lib/analytics";

function IntegrationSnippet({ clientId, projectKey }: { clientId: string; projectKey: string }) {
  const source = `"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { initializeApp } from "@vntez/sdk/app";
import { getAuth } from "@vntez/sdk/auth";
import { getAnalytics } from "@vntez/sdk/analytics";

const app = initializeApp({
  clientId: ${JSON.stringify(clientId)},
  analytics: {
    endpoint: ${JSON.stringify(ANALYTICS_ENDPOINT)},
    projectKey: ${JSON.stringify(projectKey)},
  },
});

export const auth = getAuth(app);
const analytics = getAnalytics(app);

export function AnalyticsTracker() {
  const pathname = usePathname();

  useEffect(() => {
    analytics.page(pathname);
  }, [pathname]);

  return null;
}`;

  const copy = async () => {
    await navigator.clipboard.writeText(source);
    toast.success("Integration code copied");
  };

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div>
          <p className="text-sm font-semibold">Next.js integration</p>
          <p className="mt-0.5 text-xs text-muted-foreground">App, Auth, and Analytics modules</p>
        </div>
        <Button type="button" size="xs" variant="outline" onClick={copy}>Copy code</Button>
      </div>
      <div className="border-b border-border px-4 py-2.5 text-xs text-muted-foreground">
        Install: <code>bun add @vntez/sdk@0.4.0</code> or <code>npm install @vntez/sdk@0.4.0</code>
      </div>
      <pre className="overflow-x-auto p-4 text-xs leading-6 text-foreground"><code>{source}</code></pre>
      <p className="border-t border-border px-4 py-3 text-xs text-muted-foreground">
        The project key is public and is included in the copied code. Add <code>&lt;AnalyticsTracker /&gt;</code> to your root layout.
      </p>
    </div>
  );
}

export function AnalyticsSnippet({
  clientId,
  projectKey,
  onGenerateKey,
  generating,
}: {
  clientId: string;
  projectKey: string | null;
  onGenerateKey: () => void;
  generating: boolean;
}) {
  return (
    <section className="console-panel space-y-5 p-5">
      <div>
        <h2 className="console-panel-heading">Connect your app</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Install the SDK and mount the tracker to record page views. Call <code>analytics.track()</code> for meaningful product events.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-secondary/40 p-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">Public project key · safe for browser code</p>
          <code className="mt-1 block break-all text-sm">{projectKey ?? "Not generated yet"}</code>
        </div>
        {!projectKey && (
          <Button type="button" size="xs" onClick={onGenerateKey} disabled={generating}>
            {generating ? "Generating…" : "Generate key"}
          </Button>
        )}
      </div>

      {projectKey ? (
        <>
          <p className="text-xs text-muted-foreground">The public key is shown only when generated. Copy the snippet now; generate a replacement key if you lose it.</p>
          <IntegrationSnippet clientId={clientId} projectKey={projectKey} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Generate a public key to reveal the copyable setup code.</p>
      )}
    </section>
  );
}
