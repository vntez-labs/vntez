"use client"

import { motion } from "motion/react"

const TESTIMONIALS = [
  {
    quote:
      "Tích hợp đăng nhập SSO và phân quyền RBAC cho ứng dụng nội bộ chỉ mất chưa đầy một buổi chiều. Không phải tự dựng lại bảng user hay luồng reset mật khẩu.",
    author: "Minh Tuấn",
    initials: "MT",
    role: "Lead Backend Engineer · Sản phẩm SaaS",
    avatarBg: "bg-primary/15 text-primary",
  },
  {
    quote:
      "Điểm đáng giá nhất là máy bán hàng tại quầy vẫn lên đơn bình thường khi rớt mạng, có mạng lại tự đồng bộ dữ liệu doanh thu về dashboard ngay lập tức.",
    author: "Hoàng Lan",
    initials: "HL",
    role: "Quản lý vận hành · Chuỗi bán lẻ F&B",
    avatarBg: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    quote:
      "Nhờ có Analytics và báo lỗi runtime đi kèm sẵn, team phát hiện sớm API nào chậm hoặc lỗi trên trình duyệt khách hàng trước khi nhận phản ánh.",
    author: "Đức Anh",
    initials: "ĐA",
    role: "Product Engineer · Hệ thống Web",
    avatarBg: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
]

export function Testimonials() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
      <div className="max-w-xl mb-10 space-y-2.5">
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground leading-[1.12]">
          Đánh giá từ đội ngũ vận hành.
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          Trải nghiệm thực tế khi triển khai VNTEZ cho sản phẩm và doanh nghiệp.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {TESTIMONIALS.map((item, idx) => (
          <motion.figure
            key={item.author}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.35, delay: idx * 0.08 }}
            whileHover={{ y: -3 }}
            className="rounded-2xl bg-card p-6 sm:p-7 flex flex-col justify-between space-y-6"
          >
            <blockquote className="text-sm text-foreground leading-relaxed">
              &ldquo;{item.quote}&rdquo;
            </blockquote>
            <figcaption className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-semibold ${item.avatarBg}`}
              >
                {item.initials}
              </div>
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-semibold text-foreground truncate">
                  {item.author}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {item.role}
                </div>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  )
}
