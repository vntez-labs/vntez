import type { Metadata } from "next"
import Image from "next/image"
import { ArrowRight, ChevronRight, CloudCog, Code2, Layers, Smartphone, Store, Wrench } from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { CASE_STUDIES } from "@/lib/case-studies-data"
import { getConfiguredContactChannels } from "@/lib/contact-config"
import { ProjectInquiryForm } from "@/components/landing/project-inquiry-form"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.services" })
  return {
    title: `${t("eyebrow")} — ${t("title")}`,
    description: t("subtitle"),
  }
}

export default async function ServicesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const isEn = locale === "en"
  const channels = getConfiguredContactChannels()

  const capabilities = isEn
    ? [
        {
          icon: Code2,
          title: "Web Application Development",
          desc: "Customer portals, SaaS products and internal tools built with strict TypeScript and Next.js.",
        },
        {
          icon: Smartphone,
          title: "Mobile Application Development",
          desc: "Cross-platform mobile software designed for dependable field and counter workflows.",
        },
        {
          icon: Store,
          title: "Business & Operational Software",
          desc: "Retail, inventory and operational systems modeled around how your team actually works.",
        },
        {
          icon: Layers,
          title: "System & Identity Integration",
          desc: "Single Sign-On (OAuth 2.0 / OIDC), role-based access and reliable sync across existing tools.",
        },
        {
          icon: CloudCog,
          title: "Architecture & Infrastructure",
          desc: "Database modeling, S3-compatible storage planning and pragmatic scalability reviews.",
        },
        {
          icon: Wrench,
          title: "Maintenance & Technical Support",
          desc: "Ongoing issue resolution, dependency upgrades and iterative improvements.",
        },
      ]
    : [
        {
          icon: Code2,
          title: "Phát triển ứng dụng Web",
          desc: "Cổng khách hàng, hệ thống quản trị và sản phẩm web xây dựng với TypeScript và Next.js.",
        },
        {
          icon: Smartphone,
          title: "Phát triển ứng dụng Mobile",
          desc: "Ứng dụng di động đa nền tảng tối ưu cho tác nghiệp thực tế và đồng bộ ổn định.",
        },
        {
          icon: Store,
          title: "Phần mềm vận hành doanh nghiệp",
          desc: "Phần mềm bán hàng, kho vận và quy trình nội bộ bám sát cách vận hành thực tế.",
        },
        {
          icon: Layers,
          title: "Tích hợp hệ thống & Định danh",
          desc: "Kết nối Single Sign-On (OAuth 2.0 / OIDC), phân quyền và đồng bộ dữ liệu sẵn có.",
        },
        {
          icon: CloudCog,
          title: "Kiến trúc & Hạ tầng",
          desc: "Đánh giá cấu trúc cơ sở dữ liệu, lưu trữ chuẩn S3 và phương án mở rộng hệ thống.",
        },
        {
          icon: Wrench,
          title: "Bảo trì & Hỗ trợ kỹ thuật",
          desc: "Đồng hành xử lý sự cố, nâng cấp định kỳ và cải tiến tính năng theo quá trình sử dụng.",
        },
      ]

  const processStages = isEn
    ? [
        { step: "01", name: "Discover", desc: "Clarify operational bottlenecks, constraints and success criteria." },
        { step: "02", name: "Design", desc: "Define data models, boundaries and user-facing workflows." },
        { step: "03", name: "Build", desc: "Ship working increments with clean TypeScript and automated checks." },
        { step: "04", name: "Deliver", desc: "Deploy cleanly with documentation and team handoff." },
        { step: "05", name: "Evolve", desc: "Monitor real usage, maintain stability and iterate." },
      ]
    : [
        { step: "01", name: "Discover", desc: "Làm rõ bài toán vận hành, ràng buộc thực tế và mục tiêu cần đạt." },
        { step: "02", name: "Design", desc: "Thiết kế mô hình dữ liệu, ranh giới hệ thống và trải nghiệm sử dụng." },
        { step: "03", name: "Build", desc: "Phát triển từng phần hoàn chỉnh với TypeScript chặt chẽ và kiểm thử." },
        { step: "04", name: "Deliver", desc: "Triển khai thực tế kèm tài liệu hướng dẫn và bàn giao rõ ràng." },
        { step: "05", name: "Evolve", desc: "Theo dõi vận hành, bảo trì ổn định và nâng cấp định kỳ." },
      ]

  return (
    <main>
      {/* 1. Services Hero */}
      <section className="vntez-container pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <p className="text-xs font-medium text-primary">VNTEZ Services</p>
            <h1 className="font-display text-[clamp(2.25rem,4.8vw,4rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-foreground">
              {isEn
                ? "Software engineered around real business problems."
                : "Xây dựng phần mềm giải quyết đúng bài toán thực tế."}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
              {isEn
                ? "From scoping and system architecture to production delivery and long-term maintenance."
                : "Đồng hành cùng doanh nghiệp từ khâu khảo sát kiến trúc, thiết kế giao diện đến triển khai và bảo trì lâu dài."}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#inquiry"
                className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-medium text-primary-foreground transition-colors"
              >
                <span>{isEn ? "Discuss a project" : "Trao đổi về dự án"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <Link
                href="/case-studies"
                className="inline-flex items-center gap-2 rounded-full bg-card hover:bg-muted px-6 py-3 text-sm font-medium text-foreground transition-colors"
              >
                <span>{isEn ? "Engineering evidence" : "Xem sản phẩm thực tế"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-card">
            <Image
              src="/images/services-workflow.webp"
              alt="VNTEZ Services"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* 2. Engineering Capabilities */}
      <section className="vntez-container pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
              {isEn ? "Engineering Capabilities" : "Năng lực triển khai"}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {isEn
                ? "Focused technical execution across web, mobile, business systems and cloud integration."
                : "Thực thi kỹ thuật tập trung trên nền tảng web, mobile, phần mềm doanh nghiệp và tích hợp Cloud."}
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-8">
            {capabilities.map((cap) => {
              const Icon = cap.icon
              return (
                <div key={cap.title} className="space-y-2">
                  <div className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {cap.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {cap.desc}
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
            {isEn ? "How we work" : "Quy trình làm việc"}
          </h2>
          <p className="text-sm text-muted-foreground">
            Discover → Design → Build → Deliver → Evolve
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {processStages.map((s) => (
            <div key={s.step} className="rounded-2xl bg-card p-6 space-y-3">
              <div className="font-mono text-xs text-primary">{s.step}</div>
              <h3 className="font-display text-base font-semibold text-foreground">
                {s.name}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {s.desc}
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
              {isEn ? "Engineering Evidence" : "Minh chứng năng lực kỹ thuật"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isEn
                ? "Internal VNTEZ products currently designed and operated by our team."
                : "Các sản phẩm nội bộ do chính đội ngũ VNTEZ thiết kế và vận hành."}
            </p>
          </div>
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            <span>{isEn ? "View Case Studies" : "Xem Case Studies"}</span>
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
                  {isEn ? "Internal Product" : "Sản phẩm nội bộ"}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                {isEn ? cs.title.en : cs.title.vi}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn ? cs.technicalApproach.en : cs.technicalApproach.vi}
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
                {isEn ? "Start a conversation" : "Bắt đầu trao đổi"}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn
                  ? "Send your project scope using the form or contact us directly through any verified channel below."
                  : "Gửi mô tả yêu cầu qua biểu mẫu bên cạnh hoặc liên hệ trực tiếp qua các kênh chính thức dưới đây."}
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
                    {ch.id === "phone" && !isEn ? "Điện thoại" : ch.label}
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
