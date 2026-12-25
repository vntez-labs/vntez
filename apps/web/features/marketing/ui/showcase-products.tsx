"use client"

import { motion } from "motion/react"
import { IconBook as BookOpen, IconChevronRight as ChevronRight, IconKeyboard as Keyboard, IconClock as Timer } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import {
  MARKETING_EASE,
  MARKETING_VIEWPORT,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from "@/features/marketing/ui/motion-primitives"

export function ShowcaseProducts() {
  const t = useTranslations("Products")

  return (
    <section id="products" className="vntez-container vntez-section-py">
      <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
        <div className="max-w-2xl space-y-2.5 min-w-0">
          <h2 className="font-display text-[clamp(2rem,4vw,3.25rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.08]">
            {t("title")}{" "}
            <span className="text-primary">{t("titleAccent")}</span>
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {t("subtitle")}
          </p>
        </div>

        <Link
          href="/products"
          className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4 shrink-0"
        >
          <span>{t("viewAll")}</span>
          <ChevronRight
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 lg:grid-cols-12 gap-5" stagger={0.09}>
        {/* 1. SoloType — Dark Navy & Electric Blue */}
        <StaggerItem className="lg:col-span-7 min-w-0" scale={0.985}>
          <div className="group h-full rounded-3xl bg-[#0F172A] text-white p-8 sm:p-10 flex flex-col justify-between space-y-10 overflow-hidden transition-transform duration-300 hover:-translate-y-0.5">
            <div className="space-y-3 max-w-md">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
                <Keyboard className="h-4 w-4" aria-hidden="true" />
                <span>SoloType</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">
                {t("solotype.headline")}
              </h3>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                {t("solotype.desc")}
              </p>
              <Link
                href="/products#ecosystem"
                className="group/link inline-flex items-center gap-0.5 text-sm text-[#38BDF8] hover:underline underline-offset-4 pt-1"
              >
                <span>{t("details")}</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            {/* Precision Keycap & Typing Line Visual */}
            <div className="space-y-4">
              <div className="font-mono text-base sm:text-lg leading-relaxed tracking-tight">
                <span className="text-white/95">{t("solotype.sampleViPrefix")}</span>
                <span className="text-[#38BDF8] border-b-2 border-[#38BDF8] pb-0.5">
                  {t("solotype.sampleViActive")}
                </span>
                <motion.span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-[1.1em] ml-0.5 align-middle bg-[#38BDF8]"
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                />
                <span className="text-[#64748B]">{t("solotype.sampleViSuffix")}</span>
              </div>
              <div aria-hidden="true" className="grid grid-cols-8 gap-1.5 opacity-70 pt-2">
                {Array.from({ length: 8 }).map((_, i) =>
                  i === 3 || i === 4 ? (
                    <motion.div
                      key={i}
                      className="h-7 rounded-md bg-[#38BDF8]/25 ring-1 ring-[#38BDF8]/50"
                      animate={{ opacity: [0.65, 1, 0.65] }}
                      transition={{
                        duration: 2.2,
                        repeat: Infinity,
                        delay: i === 4 ? 0.55 : 0,
                        ease: "easeInOut",
                      }}
                    />
                  ) : (
                    <div key={i} className="h-7 rounded-md bg-white/[0.06]" />
                  )
                )}
              </div>
            </div>
          </div>
        </StaggerItem>

        {/* 2. Pomoduo — Warm Cream & Orange */}
        <StaggerItem className="lg:col-span-5 min-w-0" scale={0.985}>
          <div className="group h-full rounded-3xl bg-[#FFF4ED] dark:bg-[#231610] text-[#1D1D1F] dark:text-[#F5F5F7] p-8 sm:p-10 flex flex-col justify-between space-y-8 transition-transform duration-300 hover:-translate-y-0.5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#EA580C] dark:text-[#FB923C]">
                <Timer className="h-4 w-4" aria-hidden="true" />
                <span>Pomoduo</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">
                {t("pomoduo.headline")}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("pomoduo.desc")}
              </p>
              <Link
                href="/products#ecosystem"
                className="group/link inline-flex items-center gap-0.5 text-sm text-[#EA580C] dark:text-[#FB923C] hover:underline underline-offset-4 pt-1"
              >
                <span>{t("details")}</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="flex items-center justify-between pt-4">
              <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-[#EA580C] dark:text-[#FB923C]">
                25:00
              </div>
              <motion.div
                aria-hidden="true"
                className="h-16 w-16 rounded-full border-[5px] border-[#EA580C]/20 border-t-[#EA580C]"
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              />
            </div>
          </div>
        </StaggerItem>

        {/* 3. Bonsai Reader — Sage Green & Paper White */}
        <StaggerItem className="lg:col-span-12 min-w-0" scale={0.988}>
          <div className="rounded-3xl bg-[#F3F6F1] dark:bg-[#161B15] text-[#1D1D1F] dark:text-[#F5F5F7] p-8 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-transform duration-300 hover:-translate-y-0.5">
            <div className="lg:col-span-5 min-w-0 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Bonsai Reader</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">
                {t("bonsai.headline")}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t("bonsai.desc")}
              </p>
              <Link
                href="/products#storage"
                className="group/link inline-flex items-center gap-0.5 text-sm text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4 pt-1"
              >
                <span>{t("details")}</span>
                <ChevronRight
                  className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="relative lg:col-span-7 min-w-0 lg:pl-8 space-y-2.5">
              <motion.span
                aria-hidden="true"
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={MARKETING_VIEWPORT}
                transition={{ duration: 0.8, delay: 0.15, ease: MARKETING_EASE }}
                className="hidden lg:block absolute left-0 top-0 bottom-0 w-0.5 origin-top bg-emerald-700/25 dark:bg-emerald-400/25"
              />
              <div className="font-mono text-[11px] text-muted-foreground">
                {t("bonsai.chapter")}
              </div>
              <p className="font-serif text-lg sm:text-xl text-foreground/90 leading-relaxed">
                &ldquo;{t("bonsai.excerpt")}&rdquo;
              </p>
            </div>
          </div>
        </StaggerItem>
      </StaggerGrid>
    </section>
  )
}
