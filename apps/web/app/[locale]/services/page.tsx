import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { IconChevronRight as ChevronRight, IconCloudCog as CloudCog, IconCode as Code2, IconStack as Layers, IconDeviceMobile as Smartphone, IconBuildingStore as Store, IconTool as Wrench } from "@workspace/ui/icons"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { CASE_STUDIES } from "@/features/case-studies/data/case-studies-data"
import { getConfiguredContactChannels } from "@/features/contact/data/contact-config"
import { ProjectInquiryForm } from "@/features/services/ui/project-inquiry-form"
import { ServicesHero } from "@/features/services/ui/services-hero"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.services" })
  return createWebPageMetadata({ locale, path: "/services", title: `${t("eyebrow")} — ${t("title")}`, description: t("subtitle") })
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  const channels = getConfiguredContactChannels()

  const capabilities = [
    { icon: Code2, title: "Web Application Development", desc: "Customer portals, SaaS products and internal tools built with strict TypeScript and Next.js." },
    { icon: Smartphone, title: "Mobile Application Development", desc: "Cross-platform mobile software designed for dependable field and counter workflows." },
    { icon: Store, title: "Business & Operational Software", desc: "Retail, inventory and operational systems modeled around how your team actually works." },
    { icon: Layers, title: "System & Identity Integration", desc: "Single Sign-On (OAuth 2.0 / OIDC), role-based access and reliable sync across existing tools." },
    { icon: CloudCog, title: "Architecture & Infrastructure", desc: "Database modeling, S3-compatible storage planning and pragmatic scalability reviews." },
    { icon: Wrench, title: "Maintenance & Technical Support", desc: "Ongoing issue resolution, dependency upgrades and iterative improvements." },
  ]

  const processStages = [
    { step: "01", name: "Discover", desc: "Clarify operational bottlenecks, constraints and success criteria." },
    { step: "02", name: "Design", desc: "Define data models, boundaries and user-facing workflows." },
    { step: "03", name: "Build", desc: "Ship working increments with clean TypeScript and automated checks." },
    { step: "04", name: "Deliver", desc: "Deploy cleanly with documentation and team handoff." },
    { step: "05", name: "Evolve", desc: "Monitor real usage, maintain stability and iterate." },
  ]

  return (
    <main>
      <ServicesHero />

      {/* 2. Engineering Capabilities */}
      <section className="vntez-container pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
              {copy("Engineering Capabilities")}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {copy("Focused technical execution across web, mobile, business systems and cloud integration.")}
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
            {capabilities.map((cap) => {
              const Icon = cap.icon
              return (
                <div key={copy(cap.title)} className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {copy(cap.title)}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {copy(cap.desc)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 3. How We Work */}
      <section className="vntez-container pb-20 sm:pb-24 space-y-8">
        <div className="space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
            {copy("How we work")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {processStages.map((stage) => copy(stage.name)).join(" → ")}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {processStages.map((s) => (
            <div key={s.step} className="rounded-2xl bg-card p-6 space-y-3">
              <div className="font-mono text-xs text-primary">{s.step}</div>
              <h3 className="font-display text-base font-semibold text-foreground">
                {copy(s.name)}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {copy(s.desc)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Engineering Evidence (Internal Products) */}
      <section className="vntez-container pb-20 sm:pb-24 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {copy("Engineering Evidence")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {copy("Internal VNTEZ products currently designed and operated by our team.")}
            </p>
          </div>
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <span>{copy("View Case Studies")}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {CASE_STUDIES.map((cs) => (
            <Link
              key={cs.slug}
              href="/case-studies"
              className="rounded-3xl bg-card p-7 space-y-2.5 hover:bg-accent transition-colors block"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-primary">{cs.productName}</span>
                <span className="text-muted-foreground">
                  {copy("Internal Product")}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                {copy(cs.title)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {copy(cs.technicalApproach)}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Balanced Two-Column Project Inquiry */}
      <section id="inquiry" className="vntez-container pb-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
                {copy("Start a conversation")}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {copy("Send your project scope using the form or contact us directly through any verified channel below.")}
              </p>
            </div>

            <div className="divide-y divide-border/50">
              {channels.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.href}
                  target={ch.external ? "_blank" : undefined}
                  rel={ch.external ? "noreferrer" : undefined}
                  className="py-3.5 flex items-center justify-between text-sm hover:text-primary transition-colors"
                >
                  <span className="font-medium text-foreground">
                    {ch.id === "phone" ? copy("Phone") : ch.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {ch.description}
                  </span>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            <ProjectInquiryForm />
          </div>
        </div>
      </section>
    </main>
  )
}
