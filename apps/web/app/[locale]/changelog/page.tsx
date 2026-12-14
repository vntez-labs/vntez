import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { CHANGELOG_ENTRIES } from "@/lib/changelog-data"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === "en"
  return {
    title: isEn ? "Product Changelog — VNTEZ" : "Nhật ký phát hành — VNTEZ",
    description: isEn
      ? "Verified release notes, improvements and fixes across VNTEZ products."
      : "Ghi chú phát hành, cải tiến và sửa lỗi trên các sản phẩm thuộc hệ sinh thái VNTEZ.",
  }
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const isEn = locale === "en"

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-14">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">Changelog</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {isEn ? "Product Releases & Updates" : "Nhật ký phát hành sản phẩm"}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {isEn
            ? "Documented releases, new capabilities and fixes across VNTEZ platforms."
            : "Tổng hợp các phiên bản phát hành, tính năng mới và bản sửa lỗi đã xác thực."}
        </p>
      </header>

      <section className="max-w-4xl divide-y divide-border/50">
        {CHANGELOG_ENTRIES.map((entry) => {
          const features = isEn ? entry.features.en : entry.features.vi
          const improvements = isEn ? entry.improvements.en : entry.improvements.vi
          const fixes = isEn ? entry.fixes.en : entry.fixes.vi
          const breaking = isEn ? entry.breaking.en : entry.breaking.vi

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
                      {isEn ? "New Features" : "Tính năng mới"}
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
                      {isEn ? "Improvements" : "Cải tiến"}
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
                      {isEn ? "Bug Fixes" : "Sửa lỗi"}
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
                      {isEn ? "Breaking Changes" : "Thay đổi tương thích"}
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
