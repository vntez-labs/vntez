import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { formatWebCopy } from "@/i18n/copy"
import Image from "next/image"
import { IconArrowUpRight as ArrowUpRight } from "@workspace/ui/icons"
import { setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { CASE_STUDIES } from "@/features/case-studies/data/case-studies-data"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  return createWebPageMetadata({ locale, path: "/case-studies", title: copy("Case Studies & Projects — VNTEZ"), description: copy("Internal product engineering case studies and technical approaches at VNTEZ.") })
}

export default async function CaseStudiesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-16">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">
          {copy("Verified Engineering Work")}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {copy("Case Studies & Portfolio")}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {copy("VNTEZ clearly separates internal product case studies from external client engagements. Commercial client studies are only published with explicit client permission.")}
        </p>
      </header>

      <section className="space-y-12">
        {CASE_STUDIES.map((cs) => {
          const isExternal = cs.url.startsWith("http")
          return (
            <article
              key={cs.slug}
              className="rounded-3xl bg-card p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-7 space-y-6">
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <span className="font-medium text-primary">
                    {cs.category === "internal"
                      ? copy("Internal Product Case Study")
                      : copy("Client Engagement")}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">{cs.productName}</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
                  {copy(cs.title)}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {copy("Problem")}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {copy(cs.problem)}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {copy("Solution")}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {copy(cs.solution)}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {copy("Technical Approach")}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {copy(cs.technicalApproach)}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {copy("Current Status")}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {copy(cs.outcomes)}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  {isExternal ? (
                    <a
                      href={cs.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                    >
                      <span>{formatWebCopy(copy, "Visit {product}", { product: cs.productName })}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={cs.url}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                    >
                      <span>{formatWebCopy(copy, "Explore {product}", { product: cs.productName })}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                {cs.screenshot ? (
                  <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-background">
                    <Image
                      src={cs.screenshot}
                      alt={cs.productName}
                      fill
                      sizes="(max-width: 1024px) 100vw, 480px"
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="rounded-2xl bg-background p-6 space-y-3">
                    <div className="text-xs font-medium text-muted-foreground">
                      {copy("Key Requirements")}
                    </div>
                    <ul className="space-y-2 text-sm text-foreground">
                      {cs.requirements.map((req) => (
                        <li key={req} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                          <span>{copy(req)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </section>
    </main>
  )
}
