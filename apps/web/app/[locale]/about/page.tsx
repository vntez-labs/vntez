import type { Metadata } from "next"
import { ChevronRight } from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { getConfiguredContactChannels } from "@/lib/contact-config"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.about" })
  return {
    title: `${t("eyebrow")} — ${t("title")}`,
    description: t("subtitle"),
  }
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const about = await getTranslations({ locale, namespace: "About" })
  const isEn = locale === "en"
  const channels = getConfiguredContactChannels()

  const areas = isEn
    ? [
        {
          name: "VNTEZ Cloud",
          desc: "Centralized identity, S3-compatible object storage and runtime observability.",
          href: "/cloud",
        },
        {
          name: "VNTEZ Solutions",
          desc: "Offline-first retail software (BMAN POS) and operational business tools.",
          href: "/solutions",
        },
        {
          name: "VNTEZ Products",
          desc: "Focused digital applications including SoloType, Pomoduo, Bonsai Reader and GitVN.",
          href: "/products",
        },
        {
          name: "VNTEZ Services",
          desc: "Custom web/mobile engineering, system integration and technical support.",
          href: "/services",
        },
      ]
    : [
        {
          name: "VNTEZ Cloud",
          desc: "Định danh tập trung, lưu trữ đối tượng chuẩn S3 và công cụ giám sát runtime.",
          href: "/cloud",
        },
        {
          name: "VNTEZ Solutions",
          desc: "Phần mềm bán lẻ Offline-First (BMAN POS) và giải pháp vận hành doanh nghiệp.",
          href: "/solutions",
        },
        {
          name: "VNTEZ Products",
          desc: "Các ứng dụng số độc lập như SoloType, Pomoduo, Bonsai Reader và GitVN.",
          href: "/products",
        },
        {
          name: "VNTEZ Services",
          desc: "Phát triển phần mềm theo yêu cầu, tích hợp hệ thống và hỗ trợ kỹ thuật.",
          href: "/services",
        },
      ]

  const milestones = isEn
    ? [
        {
          date: "2026-10-15",
          title: "VNTEZ IAM v1.4.0",
          desc: "Centralized OAuth 2.0 PKCE + RS256 JWKS authentication and app-scoped RBAC.",
        },
        {
          date: "2026-12-14",
          title: "VNTEZ Platform v2.0.0",
          desc: "Bilingual VI/EN corporate web presence, Trust Center, System Status and Changelog.",
        },
      ]
    : [
        {
          date: "2026-10-15",
          title: "VNTEZ IAM v1.4.0",
          desc: "Hoàn thiện xác thực OAuth 2.0 PKCE + JWKS RS256 và phân quyền theo từng ứng dụng.",
        },
        {
          date: "2026-12-14",
          title: "VNTEZ Platform v2.0.0",
          desc: "Ra mắt cổng thông tin song ngữ VI/EN, Trust Center, System Status và Changelog.",
        },
      ]

  return (
    <main className="vntez-container pt-14 pb-28 space-y-24">
      {/* 1. Brand Hero */}
      <header className="max-w-4xl space-y-6">
        <p className="text-xs font-medium text-primary">
          {isEn ? "About VNTEZ" : "Về VNTEZ"}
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
            {isEn ? "Our Story & Direction" : "Câu chuyện & Định hướng"}
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {isEn
              ? "Built with long-term ambition and present-day discipline."
              : "Tầm nhìn dài hạn đi cùng kỷ luật hoàn thiện từng sản phẩm ở hiện tại."}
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
          {isEn ? "What we build" : "Bốn mảng hoạt động"}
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
                {a.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. People, Operating Identity & Journey */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {isEn ? "Operating Identity" : "Thông tin vận hành"}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {isEn
              ? "VNTEZ is currently operated as an independent technology studio founded and led by hnamhocit. Rather than claiming premature corporate scale, we publish only verified software, documentation and direct communication channels."
              : "VNTEZ hiện vận hành như một studio công nghệ độc lập do hnamhocit sáng lập và trực tiếp phát triển. Thay vì phô trương quy mô hình thức, chúng tôi tập trung vào phần mềm chạy thật, tài liệu rõ ràng và kênh trao đổi trực tiếp."}
          </p>
          <div className="pt-2 flex flex-wrap gap-5 text-sm text-primary">
            <Link href="/status" className="hover:underline underline-offset-4">
              {isEn ? "System Status" : "Trạng thái hệ thống"} ›
            </Link>
            <Link href="/trust" className="hover:underline underline-offset-4">
              Trust Center ›
            </Link>
            <Link href="/case-studies" className="hover:underline underline-offset-4">
              Case Studies ›
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {isEn ? "Verified Milestones" : "Cột mốc đã phát hành"}
          </h2>
          <div className="divide-y divide-border/50">
            {milestones.map((m) => (
              <div key={m.date} className="py-4 first:pt-0 space-y-1">
                <div className="font-mono text-xs text-primary">{m.date}</div>
                <div className="font-display text-sm font-semibold text-foreground">
                  {m.title}
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {m.desc}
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
            {isEn ? "Connect with VNTEZ" : "Kết nối với VNTEZ"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Reach out directly for engineering inquiries or product feedback."
              : "Trao đổi trực tiếp về dự án phần mềm hoặc góp ý sản phẩm."}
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
                {ch.id === "phone" && !isEn ? "Điện thoại" : ch.label}:
              </span>{" "}
              <span className="text-muted-foreground">{ch.description}</span>
            </a>
          ))}
        </div>
      </section>
    </main>
  )
}
