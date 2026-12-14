"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import NextLink from "next/link"
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  GitBranch,
  Keyboard,
  Search,
  Timer,
} from "lucide-react"
import { Link } from "@/i18n/navigation"

export type ProductCategory = "all" | "consumer" | "business" | "cloud"

export interface CatalogProduct {
  id: string
  name: string
  category: Exclude<ProductCategory, "all">
  platform: string
  status: "generally-available" | "beta" | "in-development" | "planned"
  description: { vi: string; en: string }
  href: string
  external?: boolean
  accentColor: string
}

const CATALOG_ITEMS: CatalogProduct[] = [
  {
    id: "solotype",
    name: "SoloType",
    category: "consumer",
    platform: "Web",
    status: "generally-available",
    description: {
      vi: "Ứng dụng luyện gõ phím tiếng Việt có dấu và chế độ luyện cú pháp lập trình.",
      en: "Focused typing practice supporting Vietnamese diacritics and programming syntax.",
    },
    href: "/docs/solotype",
    accentColor: "#38BDF8",
  },
  {
    id: "pomoduo",
    name: "Pomoduo",
    category: "consumer",
    platform: "Web",
    status: "generally-available",
    description: {
      vi: "Không gian làm việc tập trung theo phiên thời gian với đồng bộ cài đặt qua VNTEZ.",
      en: "Calm Pomodoro focus workspace with cross-device preference sync via VNTEZ.",
    },
    href: "/case-studies",
    accentColor: "#EA580C",
  },
  {
    id: "bonsai-reader",
    name: "Bonsai Reader",
    category: "consumer",
    platform: "Web",
    status: "beta",
    description: {
      vi: "Trình đọc tài liệu và ghi chú tối giản, lưu trữ tài liệu cá nhân qua Edge Storage.",
      en: "Minimalist editorial reader storing personal documents via Edge Storage.",
    },
    href: "/docs/bonsai-reader",
    accentColor: "#10B981",
  },
  {
    id: "gitvn",
    name: "GitVN",
    category: "consumer",
    platform: "Web · CLI",
    status: "beta",
    description: {
      vi: "Không gian lưu trữ mã nguồn và theo dõi hoạt động phát triển cho lập trình viên.",
      en: "Source repository and engineering activity workspace for developers.",
    },
    href: "/docs/gitvn",
    accentColor: "#6366F1",
  },
  {
    id: "bman-pos",
    name: "BMAN POS",
    category: "business",
    platform: "Desktop · Web",
    status: "generally-available",
    description: {
      vi: "Phần mềm bán hàng tại quầy hoạt động liên tục ngay cả khi mất kết nối Internet.",
      en: "Offline-first retail point-of-sale that keeps checkout running without internet.",
    },
    href: "/solutions",
    accentColor: "#0071E3",
  },
  {
    id: "vntez-iam",
    name: "VNTEZ IAM",
    category: "cloud",
    platform: "Cloud · OIDC",
    status: "generally-available",
    description: {
      vi: "Cổng định danh tập trung OAuth 2.0 PKCE, JWKS RS256 và phân quyền theo ứng dụng.",
      en: "Centralized OAuth 2.0 PKCE, RS256 JWKS and app-scoped RBAC identity gateway.",
    },
    href: "https://vntez-iam.vercel.app",
    external: true,
    accentColor: "#2997FF",
  },
  {
    id: "edge-storage",
    name: "Edge Storage",
    category: "cloud",
    platform: "S3 API",
    status: "generally-available",
    description: {
      vi: "Lưu trữ đối tượng tương thích chuẩn AWS S3 cho hình ảnh, hóa đơn và tài liệu.",
      en: "AWS S3-compatible object storage for media, invoices and application assets.",
    },
    href: "/cloud",
    accentColor: "#10B981",
  },
  {
    id: "workers-hub",
    name: "Workers Hub",
    category: "cloud",
    platform: "Telemetry",
    status: "in-development",
    description: {
      vi: "Thu thập log, độ trễ endpoint và lỗi runtime cho các ứng dụng trong hệ sinh thái.",
      en: "Runtime error inspection, endpoint latency and trace observability.",
    },
    href: "/docs/workers-hub",
    accentColor: "#A78BFA",
  },
]

function statusLabel(status: CatalogProduct["status"], isEn: boolean): string {
  switch (status) {
    case "generally-available":
      return isEn ? "Available" : "Khả dụng"
    case "beta":
      return "Beta"
    case "in-development":
      return isEn ? "In development" : "Đang phát triển"
    case "planned":
      return isEn ? "Planned" : "Định hướng"
  }
}

export function ProductsPageClient({ isEn }: { isEn: boolean }) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<ProductCategory>("all")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CATALOG_ITEMS.filter((item) => {
      const catOk = category === "all" || item.category === category
      const text = `${item.name} ${item.description.vi} ${item.description.en} ${item.platform}`.toLowerCase()
      const qOk = !q || text.includes(q)
      return catOk && qOk
    })
  }, [query, category])

  const categories: { id: ProductCategory; label: string }[] = isEn
    ? [
        { id: "all", label: "All" },
        { id: "consumer", label: "Consumer Apps" },
        { id: "business", label: "Business" },
        { id: "cloud", label: "Cloud & Developer" },
      ]
    : [
        { id: "all", label: "Tất cả" },
        { id: "consumer", label: "Ứng dụng số" },
        { id: "business", label: "Doanh nghiệp" },
        { id: "cloud", label: "Cloud & Developer" },
      ]

  return (
    <main>
      {/* 1. Editorial Product Introduction */}
      <section className="vntez-container pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-primary">VNTEZ Products</p>
          <h1 className="font-display text-[clamp(2.35rem,4.8vw,4rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-foreground">
            {isEn
              ? "Independent tools crafted with restraint."
              : "Những ứng dụng gọn nhẹ, tập trung vào trải nghiệm thực tế."}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {isEn
              ? "From daily typing and focus apps to business operations and developer infrastructure—each product is scoped to solve one problem cleanly."
              : "Từ công cụ luyện gõ, tập trung làm việc đến phần mềm vận hành doanh nghiệp và hạ tầng lập trình viên — mỗi sản phẩm giải quyết trọn vẹn một bài toán cụ thể."}
          </p>
        </div>
      </section>

      {/* 2. Featured Asymmetric Bento Showcase */}
      <section className="vntez-container pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* SoloType */}
          <div className="lg:col-span-7 rounded-3xl bg-[#0F172A] text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="space-y-3 max-w-md">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
                <Keyboard className="h-4 w-4" aria-hidden="true" />
                <span>SoloType</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">
                {isEn
                  ? "Precision typing at your own cadence."
                  : "Luyện gõ phím chính xác theo nhịp độ riêng."}
              </h2>
              <p className="text-sm text-[#94A3B8] leading-relaxed">
                {isEn
                  ? "Vietnamese diacritic mastery and programming syntax drills in one clean interface."
                  : "Hỗ trợ gõ tiếng Việt có dấu chuẩn xác cùng chế độ luyện cú pháp lập trình."}
              </p>
              <NextLink
                href="/docs/solotype"
                className="inline-flex items-center gap-1 text-sm text-[#38BDF8] hover:underline pt-1"
              >
                <span>{isEn ? "Documentation" : "Xem tài liệu"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </NextLink>
            </div>
            <div className="font-mono text-base sm:text-lg text-white/90">
              <span>{isEn ? "const rhythm = " : "Nhịp độ "}</span>
              <span className="text-[#38BDF8] border-b-2 border-[#38BDF8] pb-0.5">
                {isEn ? "focus()" : "chính xác"}
              </span>
              <span className="text-[#64748B]">
                {isEn ? "; // zero distractions" : " · từng phím gõ"}
              </span>
            </div>
          </div>

          {/* Pomoduo */}
          <div className="lg:col-span-5 rounded-3xl bg-[#FFF4ED] dark:bg-[#231610] text-[#1D1D1F] dark:text-[#F5F5F7] p-8 sm:p-10 flex flex-col justify-between space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#EA580C] dark:text-[#FB923C]">
                <Timer className="h-4 w-4" aria-hidden="true" />
                <span>Pomoduo</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">
                {isEn ? "Calm focus sessions." : "Không gian tập trung."}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn
                  ? "Minimalist 25-minute work intervals with cross-device preference sync."
                  : "Chu kỳ tập trung 25 phút tối giản, đồng bộ cài đặt qua tài khoản VNTEZ."}
              </p>
            </div>
            <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-[#EA580C] dark:text-[#FB923C]">
              25:00
            </div>
          </div>

          {/* Bonsai Reader */}
          <div className="lg:col-span-6 rounded-3xl bg-[#F3F6F1] dark:bg-[#161B15] text-[#1D1D1F] dark:text-[#F5F5F7] p-8 sm:p-10 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Bonsai Reader · Beta</span>
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">
              {isEn
                ? "Editorial reading without noise."
                : "Đọc tài liệu và ghi chú không bị phân tâm."}
            </h2>
            <p className="font-serif text-base text-foreground/85 leading-relaxed border-l-2 border-emerald-700/30 pl-4">
              {isEn
                ? "Clarity comes from placing the right tool at the exact moment it is needed."
                : "Sự rõ ràng đến từ việc đặt đúng công cụ vào đúng thời điểm người dùng cần."}
            </p>
            <NextLink
              href="/docs/bonsai-reader"
              className="inline-flex items-center gap-1 text-sm text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              <span>{isEn ? "Explore Bonsai Reader" : "Tìm hiểu Bonsai Reader"}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </NextLink>
          </div>

          {/* GitVN */}
          <div className="lg:col-span-6 rounded-3xl bg-card p-8 sm:p-10 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                <GitBranch className="h-4 w-4" aria-hidden="true" />
                <span>GitVN · Beta</span>
              </div>
              <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
                {isEn
                  ? "Code hosting & developer activity."
                  : "Lưu trữ mã nguồn & hoạt động phát triển."}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn
                  ? "Repository management and commit streams connected to VNTEZ identity."
                  : "Quản lý repository và dòng hoạt động kỹ thuật tích hợp định danh VNTEZ."}
              </p>
            </div>
            <NextLink
              href="/docs/gitvn"
              className="inline-flex items-center gap-1 text-sm text-primary hover:underline"
            >
              <span>{isEn ? "View GitVN Docs" : "Xem tài liệu GitVN"}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </NextLink>
          </div>

          {/* BMAN POS Highlight */}
          <div className="lg:col-span-12 rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 p-8 sm:p-10 space-y-4">
              <span className="text-xs font-medium text-primary">
                {isEn ? "Business Software · Available" : "Phần mềm doanh nghiệp · Khả dụng"}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground">
                BMAN POS
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {isEn
                  ? "Offline-first retail checkout designed to keep stores running without interruption."
                  : "Phần mềm bán hàng tại quầy hoạt động liên tục ngay cả khi mất kết nối mạng."}
              </p>
              <Link
                href="/solutions"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                <span>{isEn ? "Explore Solutions" : "Xem giải pháp doanh nghiệp"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="lg:col-span-7 relative aspect-[16/9] w-full">
              <Image
                src="/images/bman-pos.webp"
                alt="BMAN POS"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Scalable Product Directory (Separated Consumer vs Business vs Cloud) */}
      <section className="vntez-container pb-28 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {isEn ? "Product Directory" : "Danh mục sản phẩm"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isEn
                ? "Filter across consumer applications, business software and cloud services."
                : "Lọc theo ứng dụng người dùng, phần mềm doanh nghiệp và dịch vụ Cloud."}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isEn ? "Search products..." : "Tìm sản phẩm..."}
                aria-label={isEn ? "Search products" : "Tìm kiếm sản phẩm"}
                className="h-10 w-full sm:w-56 rounded-full bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = cat.id === category
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full px-3.5 h-9 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-card p-10 text-center text-sm text-muted-foreground">
            {isEn
              ? "No products match your search criteria."
              : "Không tìm thấy sản phẩm phù hợp với từ khóa."}
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map((item) => {
              const isDocs = item.href.startsWith("/docs")
              const linkContent = (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  <span>{isEn ? "Open" : "Xem"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )

              return (
                <div
                  key={item.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center"
                >
                  <div className="md:col-span-3 flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="font-display text-base font-semibold text-foreground">
                      {item.name}
                    </span>
                  </div>

                  <div className="md:col-span-2 text-xs text-muted-foreground">
                    {item.platform}
                  </div>

                  <div className="md:col-span-2 text-xs text-muted-foreground">
                    {statusLabel(item.status, isEn)}
                  </div>

                  <div className="md:col-span-4 text-sm text-muted-foreground">
                    {isEn ? item.description.en : item.description.vi}
                  </div>

                  <div className="md:col-span-1 md:text-right">
                    {item.external ? (
                      <a href={item.href} target="_blank" rel="noreferrer">
                        {linkContent}
                      </a>
                    ) : isDocs ? (
                      <NextLink href={item.href}>{linkContent}</NextLink>
                    ) : (
                      <Link href={item.href}>{linkContent}</Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
