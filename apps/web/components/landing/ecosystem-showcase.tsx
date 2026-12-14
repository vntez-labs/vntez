"use client"

import { useState } from "react"
import { ChevronRight } from "lucide-react"
import { motion } from "motion/react"
import Link from "next/link"

type Category = "all" | "infra" | "retail" | "saas"

const CATEGORIES: { id: Category; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "infra", label: "Hạ tầng & IAM" },
  { id: "retail", label: "Bán lẻ & Dữ liệu" },
  { id: "saas", label: "Ứng dụng SaaS" },
]

const ECOSYSTEM_APPS = [
  {
    name: "VNTEZ IAM",
    role: "Định danh & SSO",
    category: "infra" as const,
    desc: "Cổng xác thực tập trung OAuth 2.0 PKCE & phân quyền RBAC cho toàn bộ hệ sinh thái.",
    href: "https://vntez-iam.vercel.app",
  },
  {
    name: "BMAN POS",
    role: "Bán lẻ Offline-First",
    category: "retail" as const,
    desc: "Quản lý bán hàng tại quầy, lưu SQLite cục bộ và đồng bộ Realtime khi có mạng.",
    href: "/products#bman-pos",
  },
  {
    name: "Workers Hub",
    role: "Hạ tầng & Telemetry",
    category: "infra" as const,
    desc: "Theo dõi hiệu năng, bắt lỗi runtime và phân tích hành vi theo thời gian thực.",
    href: "/products#telemetry",
  },
  {
    name: "SoloType",
    role: "Ứng dụng Web SaaS",
    category: "saas" as const,
    desc: "Kết nối đăng nhập một chạm và đồng bộ dữ liệu người dùng qua VNTEZ SDK.",
    href: "/products#ecosystem",
  },
  {
    name: "Pomoduo",
    role: "Công cụ Năng suất",
    category: "saas" as const,
    desc: "Đồng bộ phiên làm việc và cài đặt đa thiết bị qua Realtime Database.",
    href: "/products#ecosystem",
  },
  {
    name: "Bonsai Reader",
    role: "Lưu trữ & Đọc tài liệu",
    category: "retail" as const,
    desc: "Lưu trữ tài liệu chuẩn Edge S3 và đồng bộ ghi chú cá nhân an toàn.",
    href: "/products#storage",
  },
]

const PARTNER_SECTORS = [
  "Chuỗi bán lẻ & F&B",
  "Sản phẩm SaaS nội địa",
  "Hệ thống kho vận & Logistics",
  "Đội ngũ phát triển phần mềm",
]

export function EcosystemShowcase() {
  const [filter, setFilter] = useState<Category>("all")

  const filtered =
    filter === "all"
      ? ECOSYSTEM_APPS
      : ECOSYSTEM_APPS.filter((a) => a.category === filter)

  return (
    <section className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground leading-[1.12]">
            Hệ sinh thái ứng dụng đang vận hành thực tế.
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Từ cổng xác thực, bán lẻ tại quầy đến công cụ SaaS — tất cả dùng
            chung một nền tảng định danh, lưu trữ và giám sát.
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-sm font-normal text-primary hover:underline underline-offset-4 shrink-0"
        >
          <span>Xem tất cả sản phẩm</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Interactive Category Filter */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {CATEGORIES.map((cat) => {
          const isActive = filter === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((app) => {
          const isExternal = app.href.startsWith("http")
          return (
            <motion.div
              key={app.name}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl bg-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base font-semibold text-foreground">
                    {app.name}
                  </h3>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {app.role}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {app.desc}
                </p>
              </div>

              {isExternal ? (
                <a
                  href={app.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline underline-offset-4 w-fit"
                >
                  <span>Truy cập</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <Link
                  href={app.href}
                  className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline underline-offset-4 w-fit"
                >
                  <span>Chi tiết</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* Partner Sectors Strip */}
      <div className="mt-10 pt-8 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <span className="text-xs font-mono text-muted-foreground">
          ĐƯỢC TIN DÙNG TRONG CÁC LĨNH VỰC
        </span>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-foreground">
          {PARTNER_SECTORS.map((sector) => (
            <span key={sector}>{sector}</span>
          ))}
        </div>
      </div>
    </section>
  )
}
