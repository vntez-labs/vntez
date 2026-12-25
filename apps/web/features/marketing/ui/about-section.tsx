"use client"

import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { Reveal } from "@/features/marketing/ui/motion-primitives"

export function AboutSection() {
  const t = useTranslations("About")

  return (
    <section id="about" className="vntez-container vntez-section-py">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-start">
        <Reveal className="space-y-4">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.12]">
            {t("slogan")}
          </h2>
          <blockquote className="text-lg sm:text-xl font-display font-medium text-primary leading-snug">
            &ldquo;{t("philosophy")}&rdquo;
          </blockquote>
        </Reveal>

        <Reveal
          delay={0.12}
          className="space-y-4 text-sm sm:text-base text-muted-foreground leading-relaxed"
        >
          <p>{t("paragraph1")}</p>
          <p>{t("paragraph2")}</p>
          <div className="pt-2">
            <Link
              href="/about"
              className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
            >
              <span>{t("link")}</span>
              <ChevronRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
