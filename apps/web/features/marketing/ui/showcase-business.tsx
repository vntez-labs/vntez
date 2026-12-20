"use client"

import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import Image from "next/image"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"

const PLANNED_SOLUTIONS = ["wms", "automation"] as const

export function ShowcaseBusiness() {
  const t = useTranslations("Business")

  return (
    <section id="business" className="vntez-container vntez-section-py space-y-10">
      <div className="max-w-2xl space-y-2">
        <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.08]">
          {t("title")}{" "}
          <span className="text-primary">{t("titleAccent")}</span>
        </h2>
      </div>

      {/* Featured Product: BMAN POS */}
      <div className="rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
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
              className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
            >
              <span>{t("pos.link")}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 min-w-0 relative aspect-[16/10] w-full overflow-hidden">
          <Image
            src="/images/bman-pos.webp"
            alt="BMAN POS"
            fill
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover object-center"
          />
        </div>
      </div>

      {/* Future Business Solutions (Compact, subordinate modules) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
        {PLANNED_SOLUTIONS.map((key) => (
          <div
            key={key}
            className="rounded-2xl bg-card/70 px-6 py-5 flex items-start justify-between gap-4 min-w-0"
          >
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
        ))}
      </div>
    </section>
  )
}
