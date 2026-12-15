"use client"

import {
  CircleAlert,
  CircleCheck,
  CircleHelp,
  CircleX,
  RefreshCw,
  Send,
  type LucideIcon,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { CopyButton } from "@workspace/ui/components/copy-button"
import { ConsoleStatus, type ConsoleStatusTone } from "@/components/console-status"
import { useTelebotStore } from "../telebot-store"
import type { WorkerHealthStatus } from "../telebot-types"

const healthPresentation: Record<
  WorkerHealthStatus,
  { label: string; tone: ConsoleStatusTone; Icon: LucideIcon }
> = {
  loading: { label: "Checking", tone: "neutral", Icon: RefreshCw },
  healthy: { label: "Worker available", tone: "success", Icon: CircleCheck },
  stale: { label: "Last result is stale", tone: "warning", Icon: CircleAlert },
  unknown: { label: "Status unknown", tone: "neutral", Icon: CircleHelp },
  failed: { label: "Check failed", tone: "danger", Icon: CircleX },
}

function formatCheckedAt(value: string | null) {
  if (!value) return "Not checked yet"
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Check time unavailable"
    : date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })
}

export function WebhookStatusCard() {
  const {
    workerHealth,
    subscribers,
    openBroadcastModal,
    fetchData,
    isLoading,
  } = useTelebotStore()
  const activeCount = subscribers.filter((subscriber) => subscriber.status === "active").length
  const presentation = healthPresentation[workerHealth.status]
  const StatusIcon = presentation.Icon

  return (
    <div className="grid gap-3 lg:grid-cols-[minmax(15rem,0.75fr)_minmax(0,1.6fr)]">
      <section className="console-panel flex flex-col justify-between gap-4 p-4" aria-labelledby="subscriber-summary-title">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h2 id="subscriber-summary-title">Subscribers</h2>
            <span className="text-[13px] font-medium text-secondary-foreground tabular-nums">
              {activeCount} active
            </span>
          </div>
          <p className="console-metric-value mt-2 text-foreground">
            {subscribers.length.toLocaleString("en-US")}
          </p>
          <p className="mt-1 text-[13px] text-secondary-foreground">
            Registered Telegram accounts
          </p>
        </div>
        <Button size="sm" onClick={openBroadcastModal} className="w-fit gap-2">
          <Send className="size-3.5" aria-hidden="true" />
          Compose broadcast
        </Button>
      </section>

      <section className="console-panel space-y-3 p-4" aria-labelledby="worker-health-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <StatusIcon
              aria-hidden="true"
              className={`size-4 ${workerHealth.status === "loading" ? "animate-spin" : ""}`}
            />
            <h2 id="worker-health-title">Telegram service health</h2>
          </div>
          <div className="flex items-center gap-2">
            <ConsoleStatus tone={presentation.tone}>{presentation.label}</ConsoleStatus>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Refresh Telegram service health"
              title="Refresh health check"
              onClick={fetchData}
              disabled={isLoading}
              className="size-9"
            >
              <RefreshCw className={`size-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(12rem,0.8fr)]">
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-secondary-foreground">Health check endpoint</p>
            <div className="mt-1 flex min-w-0 items-center gap-2 rounded-md border border-border bg-secondary px-2.5 py-2">
              <code className="min-w-0 flex-1 break-all font-mono text-[13px] text-foreground">
                {workerHealth.endpoint}
              </code>
              <CopyButton
                text={workerHealth.endpoint}
                label="Copy"
                className="shrink-0 bg-card"
              />
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-[13px] font-medium text-secondary-foreground">Telegram webhook registration</p>
            <ConsoleStatus tone="neutral">Unknown</ConsoleStatus>
            <p className="text-[13px] leading-5 text-muted-foreground">
              This worker health check does not report Telegram webhook registration details.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5 text-[13px]">
          <p className="text-secondary-foreground">
            {workerHealth.message ||
              (workerHealth.status === "healthy"
                ? "The worker confirmed a healthy response."
                : workerHealth.status === "loading"
                  ? "Checking the worker now."
                  : "No confirmed health result is available.")}
          </p>
          <p className="shrink-0 text-muted-foreground tabular-nums">
            Last check: {formatCheckedAt(workerHealth.checkedAt)}
          </p>
        </div>
      </section>
    </div>
  )
}
