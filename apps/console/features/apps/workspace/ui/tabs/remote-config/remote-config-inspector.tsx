"use client"

import React, { useState } from "react"
import { IconCopy as Copy, IconCheck as Check, IconCode as Code2, IconListTree as ListTree } from "@workspace/ui/icons"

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

function formatPreviewValue(value: unknown): string {
  if (value === null) return "null"
  if (typeof value === "string") return `"${value}"`
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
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
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-border px-3 py-2">
        <button
          type="button"
          onClick={() => setActiveTab("parameters")}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            activeTab === "parameters"
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <ListTree className="size-3.5" />
          <span>Parameters ({entries.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("integration")}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
            activeTab === "integration"
              ? "bg-accent text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Code2 className="size-3.5" />
          <span>Integration</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === "parameters" ? (
          !config ? (
            <p className="p-4 text-xs text-destructive">
              Fix JSON syntax errors to inspect parameters.
            </p>
          ) : entries.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground">
              No parameters defined in this configuration.
            </p>
          ) : (
            <div className="divide-y divide-border">
              {entries.map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs hover:bg-secondary/50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono font-medium text-foreground">
                      {key}
                    </div>
                    <div className="truncate font-mono text-[11px] text-muted-foreground">
                      {formatPreviewValue(value)}
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                    {getValueType(value)}
                  </span>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-5 p-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-foreground">
                  Endpoint
                </span>
                <button
                  type="button"
                  onClick={() => onCopy(endpointUrl, "rc-endpoint")}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  {copiedField === "rc-endpoint" ? (
                    <Check className="size-3 text-emerald-500" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-md bg-secondary p-3 font-mono text-xs text-foreground">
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
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  {copiedField === "rc-snippet" ? (
                    <Check className="size-3 text-emerald-500" />
                  ) : (
                    <Copy className="size-3" />
                  )}
                  <span>Copy</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded-md bg-secondary p-3 font-mono text-xs leading-relaxed text-foreground">
                {snippet}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
