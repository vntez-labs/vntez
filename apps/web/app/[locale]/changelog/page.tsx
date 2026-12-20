import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { setRequestLocale } from "next-intl/server"
import { CHANGELOG_ENTRIES } from "@/features/changelog/data/changelog-data"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  return createWebPageMetadata({ locale, path: "/changelog", title: copy("Product Changelog — VNTEZ"), description: copy("Verified release notes, improvements and fixes across VNTEZ products.") })
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-14">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">{copy("Changelog")}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {copy("Product Releases & Updates")}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {copy("Documented releases, new capabilities and fixes across VNTEZ platforms.")}
        </p>
      </header>

      <section className="max-w-4xl divide-y divide-border/50">
        {CHANGELOG_ENTRIES.map((entry) => {
          const features = entry.features.map(copy)
          const improvements = entry.improvements.map(copy)
          const fixes = entry.fixes.map(copy)
          const breaking = entry.breaking.map(copy)

          return (
            <article
              key={entry.id}
              className="py-10 first:pt-0 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6 items-start"
            >
              <div className="space-y-1">
                <div className="font-mono text-xs text-muted-foreground">
                  {entry.date}
                </div>
                <div className="font-display text-base font-semibold text-foreground">
                  {entry.product}
                </div>
                <div className="font-mono text-xs text-primary">
                  v{entry.version}
                </div>
              </div>

              <div className="space-y-5">
                {features.length > 0 && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                      {copy("New Features")}
                    </h2>
                    <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-4">
                      {features.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {improvements.length > 0 && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                      {copy("Improvements")}
                    </h2>
                    <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-4">
                      {improvements.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {fixes.length > 0 && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                      {copy("Bug Fixes")}
                    </h2>
                    <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-4">
                      {fixes.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {breaking.length > 0 && (
                  <div className="space-y-2">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                      {copy("Breaking Changes")}
                    </h2>
                    <ul className="space-y-1.5 text-sm text-muted-foreground list-disc pl-4">
                      {breaking.map((item) => (
                        <li key={item}>{item}</li>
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
