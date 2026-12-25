"use client"

import { useEffect, useState } from "react"
import { IconCheck as Check, IconCopy as Copy, IconRefresh as RefreshCw, IconTerminal2 as Terminal } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { toast } from "@workspace/ui/components/toaster"
import { SyntaxHighlightedCode } from "@/components/console/syntax-highlighted-code"
import {
  PACKAGE_MANAGERS,
  buildAppSnippets,
  buildInstallCommand,
  generateSessionSecret,
  type AppClientType,
  type PackageManager,
  type SnippetTabId,
} from "./snippet-builders"

const PM_STORAGE_KEY = "vntez-console-pm"

function useCopiedKey() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const copy = async (value: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value)
      setCopiedKey(key)
      toast.success(`${label} copied`)
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 1800)
    } catch {
      toast.error(`Could not copy ${label.toLowerCase()}`)
    }
  }

  return { copiedKey, copy }
}

export function SdkSnippetPanel({
  appId,
  clientType,
  redirectUri,
  secret,
  active = true,
  compact = false,
  defaultTab = "auth",
}: {
  appId: string
  clientType: AppClientType
  redirectUri?: string
  secret?: string
  active?: boolean
  compact?: boolean
  defaultTab?: SnippetTabId
}) {
  const [pm, setPm] = useState<PackageManager>("bun")
  const [activeTab, setActiveTab] = useState<SnippetTabId>(defaultTab)
  const [sessionSecret, setSessionSecret] = useState<string>("")
  const [sessionSecretError, setSessionSecretError] = useState(false)
  const { copiedKey, copy } = useCopiedKey()

  useEffect(() => {
    try {
      setSessionSecret(generateSessionSecret())
    } catch {
      setSessionSecretError(true)
    }
    try {
      const saved = window.localStorage.getItem(PM_STORAGE_KEY)
      if (saved === "bun" || saved === "npm" || saved === "pnpm") {
        setPm(saved)
      }
    } catch {
      // Ignore storage access errors in private mode.
    }
  }, [])

  const handlePmChange = (next: PackageManager) => {
    setPm(next)
    try {
      window.localStorage.setItem(PM_STORAGE_KEY, next)
    } catch {
      // Ignore storage access errors.
    }
  }

  const handleRegenerateSessionSecret = () => {
    try {
      setSessionSecret(generateSessionSecret())
      setSessionSecretError(false)
      toast.success("Generated new session secret")
    } catch {
      setSessionSecretError(true)
      toast.error("Secure random generation is unavailable")
    }
  }

  const snippets = buildAppSnippets({ appId, clientType, redirectUri, secret, sessionSecret })
  const current = snippets.find((item) => item.id === activeTab) ?? snippets[0]!
  const installCmd = buildInstallCommand(pm)

  return (
    <div className="space-y-3">
      {!active && (
        <p className="rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
          Set status to <strong>Active</strong> before using this client with IAM.
        </p>
      )}

      {/* Install Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0d1727] px-3 py-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <Terminal className="size-4 shrink-0 text-slate-300" aria-hidden="true" />
          <div className="flex items-center rounded-md bg-white/[0.08] p-0.5">
            {PACKAGE_MANAGERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handlePmChange(item.id)}
                className={`cursor-pointer rounded px-2 py-0.5 font-mono text-xs font-medium transition-colors ${
                  pm === item.id
                    ? "bg-blue-500/30 text-blue-100"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <code className="truncate font-mono text-[13px] text-slate-50">{installCmd}</code>
        </div>
        <button
          type="button"
          onClick={() => void copy(installCmd, "install", "Install command")}
          className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-white/10 px-2.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/20"
        >
          {copiedKey === "install" ? (
            <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="size-3.5" aria-hidden="true" />
          )}
          {copiedKey === "install" ? "Copied" : "Copy"}
        </button>
      </div>

      {/* Tabbed Code Panel */}
      <div className="overflow-hidden rounded-xl bg-[#0d1727] shadow-[0_12px_30px_rgba(15,23,42,0.14)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.1] px-3 py-2">
          <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="SDK snippet modules">
            {snippets.map((tab) => {
              const selected = tab.id === current.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    selected
                      ? "bg-white/[0.14] text-white"
                      : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5">
            {current.id === "env" && (
              <button
                type="button"
                onClick={handleRegenerateSessionSecret}
                className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-white/10 px-2.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/20"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Regenerate
              </button>
            )}
            <button
              type="button"
              disabled={current.id === "env" && !sessionSecret}
              onClick={() => void copy(current.source, current.id, current.label)}
              className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-white/10 px-2.5 text-xs font-medium text-slate-100 transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copiedKey === current.id ? (
                <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
              {copiedKey === current.id ? "Copied" : "Copy code"}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-white/[0.03] px-4 py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className="size-1.5 shrink-0 rounded-full bg-blue-400" aria-hidden="true" />
            <code className="truncate font-mono text-xs text-slate-200">{current.filename}</code>
          </div>
          <span className="shrink-0 rounded bg-white/[0.09] px-1.5 py-0.5 text-[11px] font-medium text-slate-300">
            {current.badge}
          </span>
        </div>

        <div className={compact ? "max-h-[360px] overflow-auto" : "overflow-auto"}>
          <SyntaxHighlightedCode source={current.source} language={current.language} />
        </div>

        {current.note && (
          <p className="border-t border-white/[0.08] bg-white/[0.03] px-4 py-2 text-xs text-slate-300">
            {current.note}
          </p>
        )}
        {current.id === "env" && sessionSecretError && (
          <p role="alert" className="border-t border-white/[0.08] px-4 py-2 text-xs text-amber-200">
            This browser could not generate a secure value. Open Console in a modern browser over HTTPS and try again.
          </p>
        )}
      </div>

      {secret && (
        <div className="space-y-2 rounded-xl bg-amber-500/10 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-amber-900 dark:text-amber-200">
              One-time client secret
            </p>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => void copy(secret, "secret", "Client secret")}
              className="h-7 cursor-pointer"
            >
              {copiedKey === "secret" ? (
                <Check className="mr-1 size-3.5 text-emerald-500" aria-hidden="true" />
              ) : (
                <Copy className="mr-1 size-3.5" aria-hidden="true" />
              )}
              {copiedKey === "secret" ? "Copied" : "Copy secret"}
            </Button>
          </div>
          <code className="block break-all rounded-md bg-background/90 px-2.5 py-1.5 font-mono text-xs text-foreground">
            {secret}
          </code>
          <p className="text-xs text-amber-800 dark:text-amber-200/90">
            Hashed at rest and cannot be viewed again after leaving.
          </p>
        </div>
      )}
    </div>
  )
}
