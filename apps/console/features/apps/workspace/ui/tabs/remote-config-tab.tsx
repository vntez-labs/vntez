"use client"

import React, { useState, useEffect, useMemo, useRef } from "react"
import { IconCopy as Copy, IconCheck as Check, IconPower as Power, IconSparkles as Sparkles, IconAlertCircle as AlertCircle } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { JsonCodeEditor } from "@/components/editors/json-code-editor"
import { useAppWorkspaceStore } from "../../model/app-workspace-store"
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
    const initialConfig = { ...config, enabled: true }
    setJsonText(JSON.stringify(initialConfig, null, 2))
    updateApp({ remoteConfig: initialConfig })
  }

  const handleDisable = () => {
    if (!confirm(`Disable Remote Config for "${app.name}"?`)) return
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
      <div className="border-t border-border py-12 text-center">
        <p className="text-sm font-semibold text-foreground">
          Remote Config is disabled
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Serve dynamic JSON runtime parameters to <strong>{app.name}</strong> without redeploying.
        </p>
        <Button onClick={handleEnable} size="sm" className="mt-4 cursor-pointer gap-1.5">
          <Power className="size-3.5" />
          <span>Enable Remote Config</span>
        </Button>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100vh-148px)] flex-col border-t border-border">
      {/* Slim borderless toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2">
        <div className="flex items-center gap-3 text-xs">
          <span className="console-status" data-tone="success">
            Enabled
          </span>
          {parsedResult.error ? (
            <span className="inline-flex items-center gap-1 text-destructive">
              <AlertCircle className="size-3.5" />
              <span>{parsedResult.error}</span>
            </span>
          ) : (
            <span className="font-mono text-muted-foreground">Valid JSON</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!parsedResult.data}
            onClick={handleFormatJson}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent hover:text-foreground disabled:opacity-40"
          >
            <Sparkles className="size-3.5" />
            <span>Format</span>
          </button>
          <button
            type="button"
            onClick={() => copyToClipboard(endpointUrl, "rc-header-endpoint")}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-secondary-foreground hover:bg-accent hover:text-foreground"
          >
            {copiedField === "rc-header-endpoint" ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Copy className="size-3.5" />
            )}
            <span>Copy Endpoint</span>
          </button>
          <button
            type="button"
            onClick={handleDisable}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-destructive hover:bg-destructive/10"
          >
            <Power className="size-3.5" />
            <span>Disable</span>
          </button>
        </div>
      </div>

      {/* Borderless Split Editor + Inspector */}
      <div
        ref={containerRef}
        className="flex min-h-[540px] flex-1 flex-col lg:flex-row"
      >
        <div
          style={{ width: `${splitPercent}%` }}
          className="min-h-[420px] w-full flex-1 lg:w-auto lg:flex-none"
        >
          <JsonCodeEditor
            value={jsonText}
            onChange={handleJsonChange}
            minHeight="calc(100vh - 205px)"
            borderless
          />
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          onMouseDown={startResize}
          className="hidden w-px cursor-col-resize bg-border transition-colors hover:w-0.5 hover:bg-primary/60 lg:block"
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
