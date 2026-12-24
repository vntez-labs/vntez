"use client"

import { useState } from "react"
import { IconCheck as Check, IconCopy as Copy } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { SyntaxHighlightedCode } from "@/components/console/syntax-highlighted-code"

interface RemoteConfigInspectorProps {
  appId: string
  environment: "development" | "staging" | "production"
  endpointUrl: string
}

export function RemoteConfigInspector({
  appId,
  environment,
  endpointUrl,
}: RemoteConfigInspectorProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const sdkSnippet = `import { initializeApp } from "@vntez/sdk/app";
import { getConfig } from "@vntez/sdk/config";

const app = initializeApp({
  clientId: ${JSON.stringify(appId)},
  remoteConfigEnvironment: ${JSON.stringify(environment)},
});

const { enabled, config } = await getConfig(app).get();
console.log(enabled);
console.log(config);`

  const copy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value)
    setCopied(key)
    window.setTimeout(() => setCopied(null), 1600)
  }

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">Endpoint</span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => void copy(endpointUrl, "endpoint")}
            className="h-7 cursor-pointer gap-1 !border-0 !shadow-none text-xs hover:bg-secondary"
          >
            {copied === "endpoint" ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
            <span>{copied === "endpoint" ? "Copied" : "Copy"}</span>
          </Button>
        </div>
        <code className="block overflow-x-auto rounded-lg border border-border/80 bg-secondary/40 px-3 py-2 font-mono text-base text-foreground">
          {endpointUrl}
        </code>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">SDK Integration</span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => void copy(sdkSnippet, "snippet")}
            className="h-7 cursor-pointer gap-1 !border-0 !shadow-none text-xs hover:bg-secondary"
          >
            {copied === "snippet" ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
            <span>{copied === "snippet" ? "Copied" : "Copy code"}</span>
          </Button>
        </div>
        <div className="overflow-hidden rounded-xl bg-[#0d1727]">
          <SyntaxHighlightedCode source={sdkSnippet} language="typescript" />
        </div>
      </div>
    </div>
  )
}
