"use client"

import React, { useState } from "react"
import { Copy, Check, Code2, ListTree } from "lucide-react"

interface RemoteConfigInspectorProps {
  config: Record<string, unknown> | null
  endpointUrl: string
  copiedField: string | null
  onCopy: (text: string, fieldId: string) => void
}

function getValueType(value: unknown): string {
  if (value === null) return "null"
  if (Array.isArray(value)) return "array"
  return typeof value
}

export function RemoteConfigInspector({
  config,
  endpointUrl,
  copiedField,
  onCopy,
}: RemoteConfigInspectorProps) {
  const [activeTab, setActiveTab] = useState<"parameters" | "integration">(
    "parameters"
  )

  const entries = config ? Object.entries(config) : []
  const snippet = `const res = await fetch("${endpointUrl}");\nconst { config } = await res.json();`

  return (
    <div className="flex h-full flex-col bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("parameters")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === "parameters"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <ListTree className="h-3.5 w-3.5" />
            <span>Parameters ({entries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("integration")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              activeTab === "integration"
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Integration</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "parameters" ? (
          !config ? (
            <p className="text-xs text-rose-600 dark:text-rose-400">
              Fix JSON syntax errors to inspect parameters.
            </p>
          ) : entries.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              No parameters defined in this configuration.
            </p>
          ) : (
            <div className="space-y-2">
              {entries.map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background px-3 py-2 text-xs"
                >
                  <span className="truncate font-mono font-medium text-foreground">
                    {key}
                  </span>
                  <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {getValueType(value)}
                  </span>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  Endpoint
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(endpointUrl, "rc-endpoint")}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  {copiedField === "rc-endpoint" ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-2.5 font-mono text-[11px] text-foreground">
                {endpointUrl}
              </pre>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  Fetch Example
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(snippet, "rc-snippet")}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                >
                  {copiedField === "rc-snippet" ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-border bg-muted/40 p-2.5 font-mono text-[11px] leading-relaxed text-foreground">
                {snippet}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
