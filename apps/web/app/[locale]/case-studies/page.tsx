import type { Metadata } from "next"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { CASE_STUDIES } from "@/lib/case-studies-data"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === "en"
  return {
    title: isEn ? "Case Studies & Projects — VNTEZ" : "Dự án & Case Studies — VNTEZ",
    description: isEn
      ? "Internal product engineering case studies and technical approaches at VNTEZ."
      : "Các bài toán kỹ thuật và sản phẩm nội bộ do VNTEZ trực tiếp thiết kế và phát triển.",
  }
}

export default async function CaseStudiesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const isEn = locale === "en"

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-16">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">
          {isEn ? "Verified Engineering Work" : "Sản phẩm & Dự án thực tế"}
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {isEn ? "Case Studies & Portfolio" : "Case Studies & Năng lực triển khai"}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {isEn
            ? "VNTEZ clearly separates internal product case studies from external client engagements. Commercial client studies are only published with explicit client permission."
            : "VNTEZ tách bạch rõ các dự án sản phẩm nội bộ và dự án triển khai cho khách hàng. Hồ sơ khách hàng thương mại chỉ được công bố khi có sự đồng ý chính thức."}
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
                      ? isEn
                        ? "Internal Product Case Study"
                        : "Sản phẩm nội bộ VNTEZ"
                      : isEn
                        ? "Client Engagement"
                        : "Dự án khách hàng"}
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">{cs.productName}</span>
                </div>

                <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
                  {isEn ? cs.title.en : cs.title.vi}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {isEn ? "Problem" : "Bài toán"}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {isEn ? cs.problem.en : cs.problem.vi}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {isEn ? "Solution" : "Giải pháp"}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {isEn ? cs.solution.en : cs.solution.vi}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {isEn ? "Technical Approach" : "Kiến trúc kỹ thuật"}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {isEn ? cs.technicalApproach.en : cs.technicalApproach.vi}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="font-semibold text-foreground">
                      {isEn ? "Current Status" : "Trạng thái & Kết quả"}
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      {isEn ? cs.outcomes.en : cs.outcomes.vi}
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
                      <span>{isEn ? `Visit ${cs.productName}` : `Xem ${cs.productName}`}</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      href={cs.url}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
                    >
                      <span>{isEn ? `Explore ${cs.productName}` : `Tìm hiểu ${cs.productName}`}</span>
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
                      {isEn ? "Key Requirements" : "Yêu cầu cốt lõi"}
                    </div>
                    <ul className="space-y-2 text-sm text-foreground">
                      {(isEn ? cs.requirements.en : cs.requirements.vi).map((req) => (
                        <li key={req} className="flex items-start gap-2.5">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                          <span>{req}</span>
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
