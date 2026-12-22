"use client";

import { Button } from "@workspace/ui/components/button";
import { toast } from "@workspace/ui/components/toaster";
import { SyntaxHighlightedCode } from "@/components/console/syntax-highlighted-code";
import { ANALYTICS_ENDPOINT } from "@/lib/analytics";

function IntegrationSnippet({ projectKey }: { projectKey: string }) {
  const source = `"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Vntez } from "@vntez/sdk";

const vntez = new Vntez({
  analytics: {
    endpoint: ${JSON.stringify(ANALYTICS_ENDPOINT)},
    projectKey: ${JSON.stringify(projectKey)},
  },
});

function getAnalyticsClient() {
  return vntez.analytics;
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastSentPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname === lastSentPath.current) return;
    lastSentPath.current = pathname;
    getAnalyticsClient().page(pathname);
  }, [pathname]);

  return null;
}

export function AddToCartButton() {
  const [added, setAdded] = useState(false);

  function handleAddToCart() {
    // Demo action. In a real app, track after the cart request succeeds.
    setAdded(true);
    getAnalyticsClient().track("product_added_to_cart", {
      product_id: "sku-123",
      quantity: 1,
    });
  }

  return (
    <button type="button" onClick={handleAddToCart}>
      {added ? "Added to cart" : "Add to cart"}
    </button>
  );
}`;

  const copy = async () => {
    await navigator.clipboard.writeText(source);
    toast.success("Integration code copied");
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-sm">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="text-sm font-semibold">Next.js integration</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Page views and a product action example</p>
        </div>
        <Button type="button" size="xs" variant="outline" onClick={copy}>Copy code</Button>
      </div>
      <div className="px-4 pb-3 text-xs text-muted-foreground">
        Install: <code>bun add @vntez/sdk@0.3.1</code> or <code>npm install @vntez/sdk@0.3.1</code>
      </div>
      <SyntaxHighlightedCode source={source} language="typescript" />
      <p className="bg-secondary/50 px-4 py-3 text-xs text-muted-foreground">
        The project key is public and is included in the copied code. Use Analytics components only after consent. Add <code>&lt;AnalyticsTracker /&gt;</code> to the root layout, then use <code>&lt;AddToCartButton /&gt;</code> as the event example.
      </p>
    </div>
  );
}

export function AnalyticsSnippet({
  projectKey,
  onGenerateKey,
  generating,
}: {
  projectKey: string | null;
  onGenerateKey: () => void;
  generating: boolean;
}) {
  return (
    <section className="console-panel space-y-5 p-5">
      <div>
        <h2 className="console-panel-heading">Connect your app</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Install the SDK and add the tracker after consent to record page views. Call <code>getAnalyticsClient().track()</code> after a product action succeeds, such as adding an item to a cart.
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
          <IntegrationSnippet projectKey={projectKey} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">Generate a public key to reveal the copyable setup code.</p>
      )}
    </section>
  );
}
