"use client"

import dynamic from "next/dynamic"
import { motion } from "motion/react"
import { IconArrowRight as ArrowRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { HeroStaticFallback } from "@/features/marketing/ui/hero-generative/static-fallback"
import { MARKETING_EASE } from "@/features/marketing/ui/motion-primitives"

const HeroGenerativeCanvas = dynamic(
  () => import("@/features/marketing/ui/hero-generative/canvas"),
  {
    ssr: false,
    loading: () => <HeroStaticFallback />,
  }
)

export function Hero() {
  const t = useTranslations("Hero")

  return (
    <section className="relative min-h-[100svh] flex items-start lg:items-center overflow-hidden bg-[#F8FAFC] dark:bg-[#040711] transition-colors duration-300">
      {/* Real-Time Generative WebGL Layer */}
      <HeroGenerativeCanvas />

      {/* Subtle directional readability scrim on left for typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-[#F8FAFC]/90 via-[#F8FAFC]/55 to-transparent dark:from-[#040711]/90 dark:via-[#040711]/55 dark:to-transparent"
      />

      <div className="relative z-10 vntez-container pt-28 pb-20 sm:pt-32 sm:pb-24 lg:pt-28 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 xl:col-span-6 min-w-0 space-y-6 lg:space-y-8">
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.05, ease: MARKETING_EASE }}
              className="hero-display-headline font-display font-semibold text-foreground"
            >
              {t("headlineLine1")}
              <br />
              {t("headlineLine2")}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.16, ease: MARKETING_EASE }}
              className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md text-pretty"
            >
              {t("subtitle")}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.62, delay: 0.28, ease: MARKETING_EASE }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <Link
                href="#cloud"
                className="group inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-medium text-primary-foreground transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{t("primaryCta")}</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-background/80 dark:bg-white/[0.08] hover:bg-background dark:hover:bg-white/[0.14] px-6 py-3 text-sm font-medium text-foreground backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
              >
                <span>{t("secondaryCta")}</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
