"use client"

import { IconCircleCheck as CheckCircle2, IconExternalLink as ExternalLink, IconLink as Link2 } from "@workspace/ui/icons"
import { useAuthStore } from "@workspace/auth/store"
import { useTelebotStore } from "../model/telebot-store"

export function TelegramConnectCard() {
  const { user } = useAuthStore()
  const { subscribers } = useTelebotStore()
  const userId = user?.sub
  const userEmail = user?.email
  const deepLink = userId
    ? `https://t.me/vntez_bot?start=bind_${encodeURIComponent(userId)}`
    : null

  const linkedSub = subscribers.find(
    (subscriber) =>
      (Boolean(userEmail) &&
        subscriber.email?.toLowerCase() === userEmail?.toLowerCase()) ||
      (Boolean(userId) && subscriber.user_id === userId),
  )

  return (
    <section
      className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3 text-xs"
      aria-label="Personal Telegram notification link"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        {linkedSub ? (
          <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Link2 className="size-4 shrink-0 text-muted-foreground" />
        )}
        <div className="min-w-0">
          {linkedSub ? (
            <p className="text-foreground">
              Your account ({userEmail}) is linked to{" "}
              <span className="font-mono font-medium">
                {linkedSub.username ? `@${linkedSub.username}` : `Chat #${linkedSub.chat_id}`}
              </span>{" "}
              for instant alerts.
            </p>
          ) : (
            <p className="text-secondary-foreground">
              Receive system alerts in Telegram by linking{" "}
              <span className="font-medium text-foreground">{userEmail || "your account"}</span>{" "}
              with <span className="font-mono">@vntez_bot</span>.
            </p>
          )}
        </div>
      </div>

      {deepLink && (
        <a
          href={deepLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 font-medium text-primary hover:underline"
        >
          <span>{linkedSub ? "Open @vntez_bot" : "Link Telegram"}</span>
          <ExternalLink className="size-3.5" />
        </a>
      )}
    </section>
  )
}
