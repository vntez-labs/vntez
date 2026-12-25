"use client"

import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Reveal, StaggerGrid, StaggerItem } from "@/features/marketing/ui/motion-primitives"

const PLANNED_SOLUTIONS = ["wms", "automation"] as const

export function ShowcaseBusiness() {
  const t = useTranslations("Business")

  return (
    <section id="business" className="vntez-container vntez-section-py space-y-10">
      <Reveal className="max-w-2xl space-y-2">
        <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.08]">
          {t("title")}{" "}
          <span className="text-primary">{t("titleAccent")}</span>
        </h2>
      </Reveal>

      {/* Featured Product: BMAN POS */}
      <Reveal delay={0.08} scale={0.988}>
        <div className="group rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/5">
          <div className="lg:col-span-5 min-w-0 p-8 sm:p-12 lg:p-14 space-y-5">
            <span className="text-xs font-medium text-primary block">
              {t("pos.label")}
            </span>

            <h3 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-foreground">
              {t("pos.headline")}
            </h3>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t("pos.desc")}
            </p>

            <div className="pt-1">
              <Link
                href="/solutions"
                className="group/link inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <span>{t("pos.link")}</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0 relative aspect-[16/10] w-full overflow-hidden">
            <Image
              src="/images/bman-pos.webp"
              alt="BMAN POS"
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover object-center transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]"
            />
          </div>
        </div>
      </Reveal>

      {/* Future Business Solutions (Compact, subordinate modules) */}
      <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2" stagger={0.09}>
        {PLANNED_SOLUTIONS.map((key) => (
          <StaggerItem key={key} y={14}>
            <div className="rounded-2xl bg-card/70 px-6 py-5 flex items-start justify-between gap-4 min-w-0 transition-transform duration-200 hover:-translate-y-0.5">
              <div className="space-y-1 min-w-0">
                <h4 className="font-display text-sm font-semibold text-foreground">
                  {t(`planned.${key}.title`)}
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t(`planned.${key}.desc`)}
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-muted-foreground">
                {t(`planned.${key}.status`)}
              </span>
            </div>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  )
}
