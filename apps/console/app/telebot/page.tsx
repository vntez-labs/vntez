"use client"

import React, { useEffect } from "react"
import { IconSend as Send, IconUserPlus as UserPlus, IconRefresh as RefreshCw } from "@workspace/ui/icons"
import { AuthGuard } from "@workspace/auth/guard"
import { Button } from "@workspace/ui/components/button"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { ConsoleStatus, type ConsoleStatusTone } from "@/components/console/status/status"
import { useTelebotStore } from "../../features/telebot/model/telebot-store"
import { TelegramConnectCard } from "../../features/telebot/ui/telegram-connect-card"
import { SubscribersTable } from "../../features/telebot/ui/subscribers-table"
import { BroadcastModal } from "../../features/telebot/ui/broadcast-modal"
import { AddSubscriberModal } from "../../features/telebot/ui/add-subscriber-modal"
import type { WorkerHealthStatus } from "../../features/telebot/model/types"

const statusMap: Record<WorkerHealthStatus, { label: string; tone: ConsoleStatusTone }> = {
  loading: { label: "Checking bot...", tone: "neutral" },
  healthy: { label: "Bot Online", tone: "success" },
  stale: { label: "Bot Stale", tone: "warning" },
  unknown: { label: "Status Unknown", tone: "neutral" },
  failed: { label: "Bot Offline", tone: "danger" },
}

export default function TelebotPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <TelebotContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function TelebotContent() {
  const {
    workerHealth,
    subscribers,
    isLoading,
    fetchData,
    fetchSubscribers,
    openBroadcastModal,
    openAddModal,
    isAddModalOpen,
    closeAddModal,
  } = useTelebotStore()

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const health = statusMap[workerHealth.status]
  const activeCount = subscribers.filter((s) => s.status === "active").length

  return (
    <div className="w-full min-w-0 space-y-5">
      <ConsolePageHeader
        title="Telegram Bot"
        badge={
          <div className="flex items-center gap-2">
            <ConsoleStatus tone={health.tone}>{health.label}</ConsoleStatus>
            <span className="font-mono text-xs text-muted-foreground">
              {activeCount}/{subscribers.length} active
            </span>
          </div>
        }
        actions={
          <>
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchData}
              disabled={isLoading}
              title="Refresh bot status & subscribers"
              className="size-8 cursor-pointer text-muted-foreground hover:text-foreground"
            >
              <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={openAddModal}
              className="h-8 cursor-pointer gap-1.5 text-xs"
            >
              <UserPlus className="size-3.5" />
              <span>Add subscriber</span>
            </Button>
            <Button
              size="sm"
              onClick={openBroadcastModal}
              className="h-8 cursor-pointer gap-1.5 text-xs"
            >
              <Send className="size-3.5" />
              <span>Send broadcast</span>
            </Button>
          </>
        }
      />

      <TelegramConnectCard />
      <SubscribersTable />
      <BroadcastModal />
      <AddSubscriberModal
        isOpen={isAddModalOpen}
        onClose={closeAddModal}
        onSuccess={fetchSubscribers}
      />
    </div>
  )
}
