"use client"

import dynamic from "next/dynamic"
import { IconArrowRight as ArrowRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { HeroStaticFallback } from "@/features/marketing/ui/hero-generative/static-fallback"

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
    <section className="relative min-h-[calc(100svh-4rem)] flex items-start lg:items-center overflow-hidden bg-[#F8FAFC] dark:bg-[#040711] transition-colors duration-300">
      {/* Real-Time Generative WebGL Layer */}
      <HeroGenerativeCanvas />

      {/* Subtle directional readability scrim on left for typography contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-[#F8FAFC]/90 via-[#F8FAFC]/55 to-transparent dark:from-[#040711]/90 dark:via-[#040711]/55 dark:to-transparent"
      />

      <div className="relative z-10 vntez-container pt-12 pb-20 sm:pt-16 sm:pb-24 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-8 xl:col-span-6 min-w-0 space-y-6 lg:space-y-8">
            <h1 className="hero-display-headline font-display font-semibold text-foreground">
              {t("headlineLine1")}
              <br />
              {t("headlineLine2")}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md text-pretty">
              {t("subtitle")}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="#cloud"
                className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-medium text-primary-foreground transition-colors"
              >
                <span>{t("primaryCta")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-background/80 dark:bg-white/[0.08] hover:bg-background dark:hover:bg-white/[0.14] px-6 py-3 text-sm font-medium text-foreground backdrop-blur-md transition-colors"
              >
                <span>{t("secondaryCta")}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
