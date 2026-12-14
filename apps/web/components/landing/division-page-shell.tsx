"use client"

import NextLink from "next/link"
import { ChevronRight } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { buttonVariants } from "@workspace/ui/components/button"

export interface DivisionItem {
  name: string
  status: string
  summary: string
  href?: string
}

export function DivisionPageShell({
  eyebrow,
  title,
  subtitle,
  items,
  ctaLabel,
  ctaHref,
}: {
  eyebrow: string
  title: string
  subtitle: string
  items: DivisionItem[]
  ctaLabel: string
  ctaHref: string
}) {
  const t = useTranslations("Divisions")
  const isDocsCta = ctaHref.startsWith("/docs")

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-16">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">{eyebrow}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {title}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {subtitle}
        </p>
        <div className="pt-2">
          {isDocsCta ? (
            <NextLink
              href={ctaHref}
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className: "rounded-full px-7 h-11 text-[15px] font-medium",
              })}
            >
              {ctaLabel}
            </NextLink>
          ) : (
            <Link
              href={ctaHref}
              className={buttonVariants({
                variant: "default",
                size: "lg",
                className: "rounded-full px-7 h-11 text-[15px] font-medium",
              })}
            >
              {ctaLabel}
            </Link>
          )}
        </div>
      </header>

      <section className="divide-y divide-border/50 max-w-5xl">
        {items.map((item) => (
          <div
            key={item.name}
            className="py-7 grid grid-cols-1 md:grid-cols-[220px_140px_1fr] gap-3 md:gap-6 items-baseline"
          >
            <h2 className="font-display text-base font-semibold text-foreground">
              {item.name}
            </h2>
            <span className="text-xs text-muted-foreground">{item.status}</span>
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground leading-relaxed">
                {item.summary}
              </p>
              {item.href &&
                (item.href.startsWith("/docs") ? (
                  <NextLink
                    href={item.href}
                    className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline underline-offset-4"
                  >
                    <span>{t("learnMore")}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </NextLink>
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline underline-offset-4"
                  >
                    <span>{t("learnMore")}</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  )
}
