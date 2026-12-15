"use client"

import { CheckCircle2, ExternalLink, Link2, ShieldAlert, UserCheck } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useAuthStore } from "@workspace/auth/store"
import { useTelebotStore } from "../telebot-store"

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
    <section className="console-panel space-y-3 p-4" aria-labelledby="telegram-link-title">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
            <Link2 className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="telegram-link-title">Link a Telegram account</h2>
              {linkedSub ? (
                <span className="inline-flex items-center gap-1 rounded-md bg-success/10 px-2 py-0.5 text-[13px] font-medium text-success">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Linked
                </span>
              ) : (
                <span className="inline-flex items-center rounded-md bg-secondary px-2 py-0.5 text-[13px] font-medium text-secondary-foreground">
                  Not linked
                </span>
              )}
            </div>
            <p className="mt-1 text-[13px] text-secondary-foreground">
              {userEmail
                ? `Connect ${userEmail} to receive Telegram notifications.`
                : "Connect the signed-in IAM account to receive Telegram notifications."}
            </p>
          </div>
        </div>

        {deepLink ? (
          <a
            href={deepLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-md bg-primary px-3.5 text-[13px] font-semibold text-primary-foreground hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Open Telegram
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        ) : (
          <Button size="sm" disabled className="shrink-0 gap-2">
            Open Telegram
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </Button>
        )}
      </div>

      {linkedSub ? (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-3 text-[13px]">
          <span className="inline-flex items-center gap-1.5 text-secondary-foreground">
            <UserCheck className="size-4 text-success" aria-hidden="true" />
            Chat ID <strong className="font-mono text-foreground">{linkedSub.chat_id}</strong>
          </span>
          {linkedSub.username && (
            <span className="text-secondary-foreground">
              Telegram <strong className="font-mono text-foreground">@{linkedSub.username}</strong>
            </span>
          )}
          {linkedSub.email && (
            <span className="text-secondary-foreground">
              Account <strong className="text-foreground">{linkedSub.email}</strong>
            </span>
          )}
        </div>
      ) : (
        <p className="flex items-start gap-2 border-t border-border pt-3 text-[13px] leading-5 text-secondary-foreground">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          The current bot link includes a persistent IAM account identifier. The
          Worker source is not part of this repository, so Console cannot verify
          that the identifier is short-lived, single-use, or securely validated.
          Avoid sharing the link.
        </p>
      )}
    </section>
  )
}
