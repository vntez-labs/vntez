"use client"

import { motion } from "motion/react"
import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { CloudTile } from "@/features/cloud/ui/cloud-tile"
import { Reveal, StaggerGrid, StaggerItem } from "@/features/marketing/ui/motion-primitives"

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
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-6">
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
            className="group inline-flex items-center gap-1 text-sm font-medium text-[#2997FF] hover:underline underline-offset-4 shrink-0"
          >
            <span>{t("overviewLink")}</span>
            <ChevronRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-5" stagger={0.1}>
          <StaggerItem className="lg:col-span-12" scale={0.988}>
            <CloudTile
              layout="horizontal"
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
                  {CONNECTED_ECOSYSTEM_APPS.map((app, idx) => (
                    <span key={app} className="inline-flex items-center gap-1.5">
                      <motion.span
                        className="h-1.5 w-1.5 rounded-full bg-[#2997FF]"
                        aria-hidden="true"
                        animate={{ opacity: [0.45, 1, 0.45] }}
                        transition={{
                          duration: 2.8,
                          repeat: Infinity,
                          delay: idx * 0.45,
                          ease: "easeInOut",
                        }}
                      />
                      <span>{app}</span>
                    </span>
                  ))}
                </div>
              }
            />
          </StaggerItem>

          <StaggerItem className="lg:col-span-6" scale={0.985}>
            <CloudTile
              layout="vertical"
              className="h-full"
              label={t("storage.label")}
              accentClassName="text-[#10B981]"
              headline={t("storage.headline")}
              description={t("storage.desc")}
              linkLabel={t("storage.link")}
              href="/cloud"
              imageSrc="/images/cloud-edge-storage.webp"
              imageAlt="VNTEZ Edge Storage"
            />
          </StaggerItem>

          <StaggerItem className="lg:col-span-6" scale={0.985}>
            <CloudTile
              layout="vertical"
              className="h-full"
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
          </StaggerItem>
        </StaggerGrid>
      </div>
    </section>
  )
}
