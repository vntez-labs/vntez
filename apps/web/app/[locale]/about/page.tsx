import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getConfiguredContactChannels } from "@/features/contact/data/contact-config"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.about" })
  return createWebPageMetadata({ locale, path: "/about", title: `${t("eyebrow")} — ${t("title")}`, description: t("subtitle") })
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  const about = await getTranslations({ locale, namespace: "About" })
  const channels = getConfiguredContactChannels()

  const areas = [
    { name: "VNTEZ Cloud", desc: "Centralized identity, S3-compatible object storage and runtime observability.", href: "/cloud" },
    { name: "VNTEZ Solutions", desc: "Offline-first retail software (BMAN POS) and operational business tools.", href: "/solutions" },
    { name: "VNTEZ Products", desc: "Focused digital applications including SoloType, Pomoduo, Bonsai Reader and GitVN.", href: "/products" },
    { name: "VNTEZ Services", desc: "Custom web/mobile engineering, system integration and technical support.", href: "/services" },
  ]

  const milestones = [
    { date: "2026-10-15", title: "VNTEZ IAM v1.4.0", desc: "Centralized OAuth 2.0 PKCE + RS256 JWKS authentication and app-scoped RBAC." },
    { date: "2026-12-14", title: "VNTEZ Platform v2.0.0", desc: "Bilingual VI/EN corporate web presence, Trust Center, System Status and Changelog." },
  ]

  return (
    <main className="vntez-container pt-14 pb-28 space-y-24">
      {/* 1. Brand Hero */}
      <header className="max-w-4xl space-y-6">
        <p className="text-xs font-medium text-primary">
          {copy("About VNTEZ")}
        </p>
        <h1 className="hero-display-headline font-display font-semibold text-foreground">
          {about("slogan")}
        </h1>
        <blockquote className="text-xl sm:text-2xl font-display font-medium text-primary leading-snug max-w-3xl">
          &ldquo;{about("philosophy")}&rdquo;
        </blockquote>
      </header>

      {/* 2. Our Story, Mission & Vision */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        <div className="lg:col-span-5 space-y-3">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
            {copy("Our Story & Direction")}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {copy("Built with long-term ambition and present-day discipline.")}
          </p>
        </div>

        <div className="lg:col-span-7 space-y-4 text-base text-muted-foreground leading-relaxed">
          <p>{about("paragraph1")}</p>
          <p>{about("paragraph2")}</p>
        </div>
      </section>

      {/* 3. What We Build (4 Strategic Areas) */}
      <section className="space-y-8">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
          {copy("What we build")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {areas.map((a) => (
            <Link
              key={a.name}
              href={a.href}
              className="group rounded-3xl bg-card p-7 space-y-3 hover:bg-accent transition-colors block"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                  {a.name}
                </h3>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary" aria-hidden="true" />
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
              {copy(a.desc)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. People, Operating Identity & Journey */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {copy("Operating Identity")}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {copy("VNTEZ is currently operated as an independent technology studio founded and led by hnamhocit. Rather than claiming premature corporate scale, we publish only verified software, documentation and direct communication channels.")}
          </p>
          <div className="pt-2 flex flex-wrap gap-5 text-sm text-primary">
            <Link href="/status" className="hover:underline underline-offset-4">
              {copy("System Status")} ›
            </Link>
            <Link href="/trust" className="hover:underline underline-offset-4">
              {copy("Trust Center")} ›
            </Link>
            <Link href="/case-studies" className="hover:underline underline-offset-4">
              {copy("Case Studies")} ›
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {copy("Verified Milestones")}
          </h2>
          <div className="divide-y divide-border/50">
            {milestones.map((m) => (
              <div key={m.date} className="py-4 first:pt-0 space-y-1">
                <div className="font-mono text-xs text-primary">{m.date}</div>
                <div className="font-display text-sm font-semibold text-foreground">
                  {m.title}
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
              {copy(m.desc)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Clean Borderless Contact Row */}
      <section className="pt-6 border-t border-border/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-foreground">
            {copy("Connect with VNTEZ")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {copy("Reach out directly for engineering inquiries or product feedback.")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm">
          {channels.map((ch) => (
            <a
              key={ch.id}
              href={ch.href}
              target={ch.external ? "_blank" : undefined}
              rel={ch.external ? "noreferrer" : undefined}
              className="text-foreground hover:text-primary transition-colors"
            >
              <span className="font-medium">
                {ch.id === "phone" ? copy("Phone") : ch.label}:
              </span>{" "}
              <span className="text-muted-foreground">{ch.description}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}
