"use client"

import {
  IconLockOpen,
  IconLifebuoy,
  IconShieldCheck,
} from "@tabler/icons-react"

const COMMITMENTS = [
  {
    title: "Chủ quyền dữ liệu chuẩn mở",
    subtitle: "ZERO LOCK-IN",
    desc: "Dữ liệu lưu theo chuẩn mở AWS S3 và SQLite/Postgres. Doanh nghiệp tự do sao lưu, xuất dữ liệu hoặc chuyển hạ tầng bất kỳ lúc nào.",
    icon: IconLockOpen,
  },
  {
    title: "Nhật ký truy vết & Cảnh báo lỗi",
    subtitle: "AUDIT & MONITORING",
    desc: "Hệ thống ghi nhận lỗi runtime và nhật ký thao tác (Audit Log) để đội ngũ kỹ thuật khoanh vùng nguyên nhân nhanh chóng.",
    icon: IconShieldCheck,
  },
  {
    title: "Hỗ trợ kỹ thuật trực tiếp",
    subtitle: "DIRECT SUPPORT",
    desc: "Khi gặp sự cố tích hợp hoặc vận hành, liên hệ trực tiếp qua support@vntez.net để được đội ngũ kỹ sư kiểm tra và xử lý.",
    icon: IconLifebuoy,
  },
]

export function DataSovereignty() {
  return (
    <section id="philosophy" className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
      <div className="max-w-2xl mb-10 space-y-3">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-foreground leading-[1.12]">
          Dữ liệu của bạn.{" "}
          <span className="text-primary">Hỗ trợ rõ ràng khi có sự cố.</span>
        </h2>

        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Thiết kế hướng tới tính minh bạch: không trói buộc định dạng đóng, có
          nhật ký truy vết và kênh hỗ trợ kỹ thuật trực tiếp.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {COMMITMENTS.map((c) => {
          const IconComp = c.icon
          return (
            <div
              key={c.title}
              className="rounded-2xl bg-card p-6 sm:p-7 space-y-3"
            >
              <div className="flex items-center justify-between">
                <IconComp className="size-6 text-primary" strokeWidth={1.75} />
                <span className="font-mono text-[11px] text-muted-foreground">
                  {c.subtitle}
                </span>
              </div>

              <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-foreground">
                {c.title}
              </h3>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {c.desc}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
