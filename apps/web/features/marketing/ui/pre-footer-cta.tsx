"use client"

import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { useWebCopy } from "@/i18n/copy-client"
import { Link } from "@/i18n/navigation"
import { buttonVariants } from "@workspace/ui/components/button"
import { CONTACT_DETAILS, getConfiguredContactChannels } from "@/features/contact/data/contact-config"
import { Reveal, StaggerGrid, StaggerItem } from "@/features/marketing/ui/motion-primitives"

export function PreFooterCta() {
  const t = useTranslations("Cta")
  const { copy } = useWebCopy()
  const channels = getConfiguredContactChannels()

  return (
    <section className="vntez-container vntez-section-py">
      <Reveal scale={0.99} y={22}>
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
                  className:
                    "rounded-full px-7 h-11 text-sm font-medium transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0",
                })}
              >
                {t("primary")}
              </Link>

              <a
                href={`mailto:${CONTACT_DETAILS.supportEmail}`}
                className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <span>{t("support")}: {CONTACT_DETAILS.supportEmail}</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>

          <StaggerGrid
            className="lg:col-span-5 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm"
            stagger={0.07}
            delayChildren={0.14}
          >
            {channels.map((ch) => (
              <StaggerItem key={ch.id} y={12}>
                <a
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noreferrer" : undefined}
                  className="block rounded-2xl bg-background px-4 py-3.5 hover:bg-accent transition-all duration-200 hover:-translate-y-0.5 min-w-0"
                >
                  <div className="font-medium text-foreground text-xs">
                    {ch.id === "phone" ? copy("Phone") : ch.label}
                  </div>
                  <div className="text-xs text-muted-foreground truncate mt-0.5">
                    {ch.description}
                  </div>
                </a>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </Reveal>
    </section>
  )
}
