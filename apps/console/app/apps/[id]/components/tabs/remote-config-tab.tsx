"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { Copy, Check, Power, Sparkles, AlertCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { JsonCodeEditor } from "@/components/json-code-editor"
import { useAppWorkspaceStore } from "../../app-workspace-store"
import { RemoteConfigInspector } from "./remote-config/remote-config-inspector"

export function RemoteConfigTab() {
  const { app, updateApp, copyToClipboard, copiedField } =
    useAppWorkspaceStore()

  const config = (app?.remoteConfig || {}) as Record<string, unknown>
  const isEnabled = Boolean(config.enabled ?? Object.keys(config).length > 0)

  const [jsonText, setJsonText] = useState(() =>
    JSON.stringify(config, null, 2)
  )
  const [splitPercent, setSplitPercent] = useState(62)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (app?.remoteConfig) {
      setJsonText(JSON.stringify(app.remoteConfig, null, 2))
    }
  }, [app?.remoteConfig])

  const parsedResult = useMemo(() => {
    try {
      const parsed = JSON.parse(jsonText)
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        !Array.isArray(parsed)
      ) {
        return { data: parsed as Record<string, unknown>, error: null }
      }
      return { data: null, error: "Root JSON value must be an object." }
    } catch (err: unknown) {
      return {
        data: null,
        error: err instanceof Error ? err.message : "Invalid JSON syntax.",
      }
    }
  }, [jsonText])

  if (!app) return null

  const endpointUrl = `/api/apps/${app.id}/remote-config`

  const handleEnable = () => {
    const initialConfig = {
      ...config,
      enabled: true,
    }
    setJsonText(JSON.stringify(initialConfig, null, 2))
    updateApp({ remoteConfig: initialConfig })
  }

  const handleDisable = () => {
    if (
      !confirm(
        `Are you sure you want to disable Remote Config for "${app.name}"?`
      )
    ) {
      return
    }
    const disabledConfig = { ...config, enabled: false }
    setJsonText(JSON.stringify(disabledConfig, null, 2))
    updateApp({ remoteConfig: disabledConfig })
  }

  const handleJsonChange = (text: string) => {
    setJsonText(text)
    try {
      const parsed = JSON.parse(text)
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        !Array.isArray(parsed)
      ) {
        updateApp({ remoteConfig: parsed })
      }
    } catch {
      // Allow transient syntax errors while editing
    }
  }

  const handleFormatJson = () => {
    if (!parsedResult.data) return
    setJsonText(JSON.stringify(parsedResult.data, null, 2))
  }

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault()
    const onMove = (moveEvent: MouseEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const next = ((moveEvent.clientX - rect.left) / rect.width) * 100
      setSplitPercent(Math.min(75, Math.max(40, next)))
    }
    const onUp = () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", onUp)
    }
    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", onUp)
  }

  if (!isEnabled) {
    return (
      <div className="mx-auto my-6 max-w-xl space-y-5 rounded-xl border border-border bg-card p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-muted text-muted-foreground">
          <Power className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-foreground">
            Remote Config is disabled
          </h3>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Enable Remote Config to serve dynamic JSON configuration parameters
            to <strong>{app.name}</strong> without redeploying.
          </p>
        </div>
        <Button
          onClick={handleEnable}
          className="cursor-pointer gap-2 rounded-lg px-4 text-xs font-semibold"
        >
          <Power className="h-3.5 w-3.5" />
          <span>Enable Remote Config</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <span>Enabled</span>
          </span>
          {parsedResult.error ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>{parsedResult.error}</span>
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">
              Valid JSON
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!parsedResult.data}
            onClick={handleFormatJson}
            className="h-7 cursor-pointer gap-1.5 rounded-lg px-2.5 text-xs"
          >
            <Sparkles className="h-3 w-3" />
            <span>Format JSON</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => copyToClipboard(endpointUrl, "rc-header-endpoint")}
            className="h-7 cursor-pointer gap-1.5 rounded-lg px-2.5 text-xs"
          >
            {copiedField === "rc-header-endpoint" ? (
              <Check className="h-3 w-3 text-emerald-500" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            <span>Copy Endpoint</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleDisable}
            className="h-7 cursor-pointer gap-1.5 rounded-lg border-rose-500/30 px-2.5 text-xs text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
          >
            <Power className="h-3 w-3" />
            <span>Disable</span>
          </Button>
        </div>
      </div>

      {/* Primary JSON Editor + Resizable Inspector */}
      <div
        ref={containerRef}
        className="flex min-h-[540px] flex-col overflow-hidden rounded-xl border border-border bg-card lg:flex-row"
      >
        <div
          style={{ width: `${splitPercent}%` }}
          className="min-h-[360px] w-full flex-1 lg:w-auto lg:flex-none"
        >
          <JsonCodeEditor
            value={jsonText}
            onChange={handleJsonChange}
          />
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={startResize}
          className="hidden w-1.5 cursor-col-resize bg-border/60 transition-colors hover:bg-primary/50 lg:block"
        />

        <div className="min-h-[240px] flex-1 border-t border-border lg:border-t-0">
          <RemoteConfigInspector
            config={parsedResult.data}
            endpointUrl={endpointUrl}
            copiedField={copiedField}
            onCopy={copyToClipboard}
          />
        </div>
      </div>
    </div>
  )
}
