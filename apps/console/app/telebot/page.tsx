"use client"

import React, { useEffect } from "react"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
import { ConsolePageHeader } from "@/components/console-page-header"
import { useTelebotStore } from "./telebot-store"
import { WebhookStatusCard } from "./components/webhook-status-card"
import { TelegramConnectCard } from "./components/telegram-connect-card"
import { SubscribersTable } from "./components/subscribers-table"
import { BroadcastModal } from "./components/broadcast-modal"
import { AddSubscriberModal } from "./components/add-subscriber-modal"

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
  const { fetchData, fetchSubscribers, isAddModalOpen, closeAddModal } =
    useTelebotStore()

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return (
    <div className="w-full min-w-0 space-y-5">
      <ConsolePageHeader
        title="Telegram Subscribers"
      />

      <WebhookStatusCard />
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
