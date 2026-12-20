"use client"

import Image from "next/image"
import { IconArrowRight as ArrowRight, IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { CASE_STUDIES } from "@/features/case-studies/data/case-studies-data"
import { useWebCopy } from "@/i18n/copy-client"

export function CredibilityStrip() {
  const { copy } = useWebCopy()
  const cases = useTranslations("Cases")
  const trust = useTranslations("Trust")

  const trustColumns = [
    {
      title: trust("statusTitle"),
      desc: trust("statusDesc"),
      href: "/status",
    },
    {
      title: trust("changelogTitle"),
      desc: trust("changelogDesc"),
      href: "/changelog",
    },
    {
      title: trust("securityTitle"),
      desc: trust("securityDesc"),
      href: "/trust",
    },
  ] as const

  return (
    <section className="vntez-container vntez-section-py space-y-20">
      {/* Engineering in practice — Editorial Case Studies */}
      <div className="space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl min-w-0">
            <h2 className="font-display text-[clamp(1.85rem,3.6vw,2.85rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
              {cases("title")}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground">
              {cases("subtitle")}
            </p>
          </div>
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4 shrink-0"
          >
            <span>{cases("viewAll")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {CASE_STUDIES.map((cs) => {
            const imgSrc = cs.screenshot ?? "/images/cloud-iam-orbital.webp"
            return (
              <Link
                key={cs.slug}
                href="/case-studies"
                className="group space-y-5 block min-w-0"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-[#0B101B]">
                  <Image
                    src={imgSrc}
                    alt={cs.productName}
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02]"
                  />
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="font-medium text-primary">{cs.productName}</span>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground">{cases("internalTag")}</span>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                    {copy(cs.title)}
                  </h3>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                    <span className="font-medium text-foreground">{cases("problemLabel")}:</span>{" "}
                    {copy(cs.problem)}
                  </p>

                  <p className="text-sm text-muted-foreground leading-relaxed">
                    <span className="font-medium text-foreground">{cases("approachLabel")}:</span>{" "}
                    {copy(cs.technicalApproach)}
                  </p>

                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary pt-1">
                    <span>{cases("readMore")}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Compact Open 3-Column Trust Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-border/40">
        {trustColumns.map((col) => (
          <Link key={col.href} href={col.href} className="group space-y-1.5 block min-w-0">
            <div className="inline-flex items-center gap-1 font-display text-base font-semibold text-foreground group-hover:text-primary transition-colors">
              <span>{col.title}</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              {col.desc}
            </p>
          </Link>
        ))}
      </div>
    </section>
  )
}
