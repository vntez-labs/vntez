"use client"

import { IconCheck as Check, IconCopy as Copy } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { SyntaxHighlightedCode } from "@/components/console/syntax-highlighted-code"

interface RemoteConfigInspectorProps {
  config: Record<string, unknown> | null
  endpointUrl: string
  copiedField: string | null
  onCopy: (text: string, fieldId: string) => void
}

export function RemoteConfigInspector({
  endpointUrl,
  copiedField,
  onCopy,
}: RemoteConfigInspectorProps) {
  const appId = endpointUrl.split("/")[3] || "my-app"
  const sdkSnippet = `import { initializeApp } from "@vntez/sdk/app";
import { getConfig } from "@vntez/sdk/config";

const app = initializeApp({
  clientId: ${JSON.stringify(appId)},
});

const { enabled, config } = await getConfig(app).get();
console.log(enabled);
console.log(config);`

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-foreground">Endpoint</span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => onCopy(endpointUrl, "rc-endpoint")}
            className="h-7 cursor-pointer gap-1 !border-0 !shadow-none text-xs hover:bg-secondary"
          >
            {copiedField === "rc-endpoint" ? (
              <Check className="size-3.5 text-emerald-600" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>{copiedField === "rc-endpoint" ? "Copied" : "Copy"}</span>
          </Button>
        </div>
        <code className="block overflow-x-auto rounded-lg bg-[#f1f5f9] px-3 py-2 font-mono text-xs text-foreground dark:bg-white/[0.06]">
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
            onClick={() => onCopy(sdkSnippet, "rc-snippet")}
            className="h-7 cursor-pointer gap-1 !border-0 !shadow-none text-xs hover:bg-secondary"
          >
            {copiedField === "rc-snippet" ? (
              <Check className="size-3.5 text-emerald-600" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>{copiedField === "rc-snippet" ? "Copied" : "Copy code"}</span>
          </Button>
        </div>
        <div className="overflow-hidden rounded-xl bg-[#0d1727]">
          <SyntaxHighlightedCode source={sdkSnippet} language="typescript" />
        </div>
      </div>
    </div>
  )
}
