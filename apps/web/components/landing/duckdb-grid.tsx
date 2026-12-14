"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import {
  IconServer2,
  IconShieldCheck,
  IconDatabase,
  IconChartBar,
  IconLifebuoy,
  IconLayersLinked,
} from "@tabler/icons-react"

const PRODUCTS = [
  {
    icon: IconShieldCheck,
    title: "Định danh & Phân quyền (IAM)",
    desc: "Đăng nhập một chạm (SSO) qua OAuth 2.0 PKCE, quản lý người dùng và phân quyền RBAC chi tiết theo từng ứng dụng.",
    href: "/products#vntez-iam",
    cta: "Khám phá vntez-iam",
  },
  {
    icon: IconDatabase,
    title: "Realtime Database",
    desc: "Đồng bộ dữ liệu tức thời giữa web, mobile và máy POS tại quầy. Vận hành trơn tru kể cả khi mất mạng rồi tự động sync lại.",
    href: "/products#bman-pos",
    cta: "Tìm hiểu Realtime DB",
  },
  {
    icon: IconServer2,
    title: "Lưu trữ Edge (S3)",
    desc: "Lưu trữ hình ảnh, hóa đơn, tài liệu tương thích chuẩn AWS S3. Chi phí minh bạch, không phát sinh phí tải về bất ngờ.",
    href: "/products#storage",
    cta: "Tìm hiểu lưu trữ",
  },
  {
    icon: IconChartBar,
    title: "Analytics & Hiệu năng",
    desc: "Theo dõi tốc độ phản hồi, điểm nghẽn hiệu năng và hành vi sử dụng theo thời gian thực ngay trên một màn hình.",
    href: "/products#telemetry",
    cta: "Xem Analytics",
  },
  {
    icon: IconLifebuoy,
    title: "Giám sát lỗi & Hỗ trợ sự cố",
    desc: "Tự động bắt lỗi runtime, lưu nhật ký truy vết (Audit Log) và cảnh báo sớm kèm hỗ trợ kỹ thuật trực tiếp khi có sự cố.",
    href: "/#philosophy",
    cta: "Quy trình hỗ trợ",
  },
  {
    icon: IconLayersLinked,
    title: "Tích hợp 1 SDK duy nhất",
    desc: "Kết nối toàn bộ xác thực, dữ liệu, lưu trữ và giám sát qua một bộ SDK đồng nhất, dễ cài đặt cho mọi nền tảng.",
    href: "/products#ecosystem",
    cta: "Xem tài liệu SDK",
  },
]

export function DuckDbGrid() {
  return (
    <section id="products" className="mx-auto max-w-6xl px-6 py-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PRODUCTS.map((item) => {
          const Icon = item.icon
          return (
            <div
              key={item.title}
              className="rounded-2xl bg-card p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <Icon className="size-6 text-primary" strokeWidth={1.75} />
                <h3 className="font-display text-base font-semibold tracking-[-0.01em] text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>

              <Link
                href={item.href}
                className="inline-flex items-center gap-0.5 text-xs font-normal text-primary hover:underline underline-offset-4 w-fit"
              >
                <span>{item.cta}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )
        })}
      </div>
    </section>
  )
}
