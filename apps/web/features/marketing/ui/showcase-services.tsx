"use client"

import { IconChevronRight as ChevronRight, IconCloudCog as CloudCog, IconCode as Code2, IconStack as Layers, IconTool as Wrench } from "@workspace/ui/icons"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { buttonVariants } from "@workspace/ui/components/button"
import { Reveal, StaggerGrid, StaggerItem } from "@/features/marketing/ui/motion-primitives"

const CAPABILITIES = [
  { key: "custom", icon: Code2 },
  { key: "integration", icon: Layers },
  { key: "architecture", icon: CloudCog },
  { key: "support", icon: Wrench },
] as const

export function ShowcaseServices() {
  const t = useTranslations("Services")

  return (
    <section id="services" className="vntez-container vntez-section-py">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <Reveal
          scale={0.97}
          duration={0.72}
          className="group lg:col-span-6 min-w-0 relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-card"
        >
          <Image
            src="/images/services-workflow.webp"
            alt={t("imageAlt")}
            fill
            sizes="(max-width: 1024px) 100vw, 48vw"
            className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
          />
        </Reveal>

        <div className="lg:col-span-6 min-w-0 space-y-7">
          <Reveal delay={0.08} className="space-y-3">
            <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.08]">
              {t("title")}{" "}
              <span className="text-primary">{t("titleAccent")}</span>
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t("subtitle")}
            </p>
          </Reveal>

          <StaggerGrid
            className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5"
            stagger={0.07}
            delayChildren={0.12}
          >
            {CAPABILITIES.map(({ key, icon: Icon }) => (
              <StaggerItem key={key} y={12} className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-foreground">
                    {t(`items.${key}.title`)}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t(`items.${key}.desc`)}
                </p>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <Reveal delay={0.22} y={12} className="flex flex-wrap items-center gap-5 pt-1">
            <Link
              href="/contact"
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className:
                  "rounded-full px-6 h-11 text-sm font-medium transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0",
              })}
            >
              {t("ctaPrimary")}
            </Link>

            <Link
              href="/services"
              className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
            >
              <span>{t("ctaSecondary")}</span>
              <ChevronRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
