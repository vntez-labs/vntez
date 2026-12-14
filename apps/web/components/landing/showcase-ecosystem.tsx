"use client"

import { useState } from "react"
import { Activity, BookOpen, ChevronRight, Keyboard, Timer } from "lucide-react"
import Link from "next/link"

const TELEMETRY_EVENTS = [
  { app: "bman-pos", event: "sync.completed", detail: "14 orders synced", state: "ok" },
  { app: "iam-web", event: "oauth.token.issued", detail: "PKCE S256 verified", state: "ok" },
  { app: "solotype", event: "client.error.captured", detail: "TypeError handled & logged", state: "warn" },
]

const SAAS_PRODUCTS = [
  {
    icon: Keyboard,
    name: "SoloType",
    tag: "Web App",
    desc: "Nền tảng luyện gõ và thi đấu tốc độ kết nối VNTEZ IAM SSO.",
    href: "/products#ecosystem",
  },
  {
    icon: Timer,
    name: "Pomoduo",
    tag: "Năng suất",
    desc: "Không gian làm việc tập trung đồng bộ tiến độ đa thiết bị.",
    href: "/products#ecosystem",
  },
  {
    icon: BookOpen,
    name: "Bonsai Reader",
    tag: "Tài liệu",
    desc: "Trình đọc và lưu trữ ghi chú đám mây trên hạ tầng Edge S3.",
    href: "/products#storage",
  },
]

export function ShowcaseEcosystem() {
  const [selectedIdx, setSelectedIdx] = useState(0)

  return (
    <section className="mx-auto max-w-6xl px-6 py-14 sm:py-20 space-y-10">
      {/* Asymmetric Split: Workers Hub (Telemetry & Error Monitoring) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-8 items-center rounded-3xl bg-card p-7 sm:p-10">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 font-mono text-xs text-primary">
            <Activity className="h-4 w-4" />
            <span>WORKERS HUB</span>
          </div>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
            Giám sát lỗi &amp; hiệu năng theo thời gian thực.
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Ghi nhận sự kiện runtime, phân tích bottleneck và lưu nhật ký truy
            vết tập trung cho mọi ứng dụng trong hệ sinh thái.
          </p>
          <Link
            href="/products#telemetry"
            className="inline-flex items-center gap-0.5 text-sm text-primary hover:underline underline-offset-4"
          >
            <span>Khám phá Workers Hub</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-2xl bg-background border border-border p-4 space-y-2">
          <div className="flex items-center justify-between pb-2 border-b border-border font-mono text-[11px] text-muted-foreground">
            <span>TELEMETRY STREAM (MINH HỌA)</span>
            <span>Chọn dòng để xem</span>
          </div>
          {TELEMETRY_EVENTS.map((ev, i) => (
            <button
              key={ev.event}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`w-full text-left rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                selectedIdx === i ? "bg-card" : "hover:bg-card/60"
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    ev.state === "warn" ? "bg-amber-500" : "bg-primary"
                  }`}
                />
                <span className="font-mono text-xs font-medium text-foreground truncate">
                  {ev.app}
                </span>
                <span className="font-mono text-xs text-muted-foreground truncate">
                  {ev.event}
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                {ev.detail}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3-Up Verified Ecosystem Apps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {SAAS_PRODUCTS.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.name}
              className="rounded-2xl bg-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {item.tag}
                  </span>
                </div>
                <h4 className="font-display text-base font-semibold text-foreground">
                  {item.name}
                </h4>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <Link
                href={item.href}
                className="inline-flex items-center gap-0.5 text-xs text-primary hover:underline underline-offset-4 w-fit"
              >
                <span>Chi tiết</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}
