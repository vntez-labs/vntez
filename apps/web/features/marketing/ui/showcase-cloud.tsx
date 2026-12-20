"use client"

import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { CloudTile } from "@/features/cloud/ui/cloud-tile"

const CONNECTED_ECOSYSTEM_APPS = ["BMAN POS", "SoloType", "Pomoduo", "Bonsai Reader"] as const

export function ShowcaseCloud() {
  const t = useTranslations("Cloud")

  return (
    <section
      id="cloud"
      style={{ backgroundColor: "#070A12", color: "#F5F5F7" }}
      className="w-full cloud-section-surface vntez-section-py"
    >
      <div className="vntez-container space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <h2 className="font-display text-[clamp(2rem,4.2vw,3.25rem)] font-semibold tracking-[-0.025em] leading-[1.08] text-white">
              {t("title")}{" "}
              <span className="text-[#2997FF]">{t("titleAccent")}</span>
            </h2>
            <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
              {t("subtitle")}
            </p>
          </div>

          <Link
            href="/cloud"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#2997FF] hover:underline underline-offset-4 shrink-0"
          >
            <span>{t("overviewLink")}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <CloudTile
            layout="horizontal"
            className="lg:col-span-12"
            label={t("iam.label")}
            accentClassName="text-[#2997FF]"
            headline={t("iam.headline")}
            description={t("iam.desc")}
            linkLabel={t("iam.link")}
            href="/cloud"
            imageSrc="/images/cloud-iam-orbital.webp"
            imageAlt="VNTEZ IAM"
            footerSlot={
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-[#A1A1A6]">
                {CONNECTED_ECOSYSTEM_APPS.map((app) => (
                  <span key={app} className="inline-flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#2997FF]" aria-hidden="true" />
                    <span>{app}</span>
                  </span>
                ))}
              </div>
            }
          />

          <CloudTile
            layout="vertical"
            className="lg:col-span-6"
            label={t("storage.label")}
            accentClassName="text-[#10B981]"
            headline={t("storage.headline")}
            description={t("storage.desc")}
            linkLabel={t("storage.link")}
            href="/cloud"
            imageSrc="/images/cloud-edge-storage.webp"
            imageAlt="VNTEZ Edge Storage"
          />

          <CloudTile
            layout="vertical"
            className="lg:col-span-6"
            label={t("workers.label")}
            accentClassName="text-[#A78BFA]"
            metaNote={`${t("workers.statusLabel")} · ${t("workers.badge")}`}
            headline={t("workers.headline")}
            description={t("workers.desc")}
            linkLabel={t("workers.link")}
            href="/cloud"
            imageSrc="/images/cloud-workers-trace.webp"
            imageAlt="VNTEZ Workers Hub"
          />
        </div>
      </div>
    </section>
  )
}
