import type { Metadata } from "next"
import Link from "next/link"
import { IconFileText } from "@tabler/icons-react"
import { fetchRootLegalDoc } from "@/lib/supabase-legal"
import { formatIsoDate } from "@/lib/date-format"
import { BlogMarkdownReader } from "../blog/[slug]/components/blog-markdown-reader"

export const metadata: Metadata = {
  title: "Điều khoản dịch vụ — vntez",
  description:
    "Điều khoản sử dụng dịch vụ, cam kết mức độ dịch vụ SLA 99.95%, quyền sở hữu trí tuệ và bảo lãnh không vendor lock-in của vntez.",
}

export default async function TermsPage() {
  const doc = await fetchRootLegalDoc(["terms", "terms-of-service"])

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:py-24 space-y-12">
      <div className="space-y-4 border-b border-black/[0.06] dark:border-white/[0.06] pb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#E5484D]/10 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider text-[#E5484D]">
          <IconFileText className="size-4" />
          <span>ĐIỀU KHOẢN SỬ DỤNG DỊCH VỤ</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          {doc?.title || "Điều khoản Dịch vụ vntez Platform"}
        </h1>

        <p className="text-sm text-zinc-500 font-mono">
          Phiên bản {doc?.version || "2.5.0"} • Hiệu lực từ: {formatIsoDate(doc?.effectiveDate || "2026-01-01")} • Tuân thủ SLA 99.95%
        </p>
      </div>

      {doc?.content ? (
        <BlogMarkdownReader content={doc.content} />
      ) : (
        <div className="space-y-6 text-sm text-zinc-700 dark:text-zinc-300">
          <p>Dữ liệu đang được đồng bộ từ cơ sở dữ liệu chính...</p>
        </div>
      )}

      <div className="pt-6 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-xs text-zinc-500">
        <Link href="/" className="text-[#E5484D] font-semibold hover:underline">
          ← Quay về trang chủ
        </Link>
        <Link href="/privacy" className="hover:underline">
          Xem Chính sách bảo mật →
        </Link>
      </div>
    </div>
  )
}
