"use client"

import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { useWebCopy } from "@/i18n/copy-client"
import { Link } from "@/i18n/navigation"
import { buttonVariants } from "@workspace/ui/components/button"
import { CONTACT_DETAILS, getConfiguredContactChannels } from "@/features/contact/data/contact-config"

export function PreFooterCta() {
  const t = useTranslations("Cta")
  const { copy } = useWebCopy()
  const channels = getConfiguredContactChannels()

  return (
    <section className="vntez-container vntez-section-py">
      <div className="rounded-3xl bg-card px-6 py-14 sm:px-12 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 min-w-0 space-y-4">
          <h2 className="font-display text-[clamp(1.85rem,3.6vw,2.75rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.1] text-balance">
            {t("title")}
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-xl">
            {t("subtitle")}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-5">
            <Link
              href="/services"
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className: "rounded-full px-7 h-11 text-sm font-medium",
              })}
            >
              {t("primary")}
            </Link>

            <a
              href={`mailto:${CONTACT_DETAILS.supportEmail}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
            >
              <span>{t("support")}: {CONTACT_DETAILS.supportEmail}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          {channels.map((ch) => (
            <a
              key={ch.id}
              href={ch.href}
              target={ch.external ? "_blank" : undefined}
              rel={ch.external ? "noreferrer" : undefined}
              className="rounded-2xl bg-background px-4 py-3.5 hover:bg-accent transition-colors min-w-0"
            >
              <div className="font-medium text-foreground text-xs">
                {ch.id === "phone" ? copy("Phone") : ch.label}
              </div>
              <div className="text-xs text-muted-foreground truncate mt-0.5">
                {ch.description}
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
