import Image from "next/image"
import NextLink from "next/link"
import {
  BookOpen,
  ChevronRight,
  GitBranch,
  Keyboard,
  Timer,
} from "lucide-react"
import { Link } from "@/i18n/navigation"

export function ProductsFeaturedShowcase({ isEn }: { isEn: boolean }) {
  return (
    <section className="vntez-container pb-20 sm:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-3xl bg-[#0F172A] text-white p-8 sm:p-10 flex flex-col justify-between space-y-8">
          <div className="space-y-3 max-w-md">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#38BDF8]">
              <Keyboard className="h-4 w-4" aria-hidden="true" />
              <span>SoloType</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em]">
              {isEn ? "Precision typing at your own cadence." : "Luyện gõ phím chính xác theo nhịp độ riêng."}
            </h2>
            <p className="text-sm text-[#94A3B8] leading-relaxed">
              {isEn
                ? "Vietnamese diacritic mastery and programming syntax drills in one clean interface."
                : "Hỗ trợ gõ tiếng Việt có dấu chuẩn xác cùng chế độ luyện cú pháp lập trình."}
            </p>
            <NextLink href="/docs/solotype" className="inline-flex items-center gap-1 text-sm text-[#38BDF8] hover:underline pt-1">
              <span>{isEn ? "Documentation" : "Xem tài liệu"}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </NextLink>
          </div>
          <div className="font-mono text-base sm:text-lg text-white/90">
            <span>{isEn ? "const rhythm = " : "Nhịp độ "}</span>
            <span className="text-[#38BDF8] border-b-2 border-[#38BDF8] pb-0.5">{isEn ? "focus()" : "chính xác"}</span>
            <span className="text-[#64748B]">{isEn ? "; // zero distractions" : " · từng phím gõ"}</span>
          </div>
        </div>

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
          <div className="font-mono text-5xl sm:text-6xl font-semibold tracking-tight tabular-nums text-[#EA580C] dark:text-[#FB923C]">25:00</div>
        </div>

        <div className="lg:col-span-6 rounded-3xl bg-[#F3F6F1] dark:bg-[#161B15] text-[#1D1D1F] dark:text-[#F5F5F7] p-8 sm:p-10 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Bonsai Reader · Beta</span>
          </div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em]">
            {isEn ? "Editorial reading without noise." : "Đọc tài liệu và ghi chú không bị phân tâm."}
          </h2>
          <p className="font-serif text-base text-foreground/85 leading-relaxed border-l-2 border-emerald-700/30 pl-4">
            {isEn
              ? "Clarity comes from placing the right tool at the exact moment it is needed."
              : "Sự rõ ràng đến từ việc đặt đúng công cụ vào đúng thời điểm người dùng cần."}
          </p>
          <NextLink href="/docs/bonsai-reader" className="inline-flex items-center gap-1 text-sm text-emerald-700 dark:text-emerald-400 hover:underline">
            <span>{isEn ? "Explore Bonsai Reader" : "Tìm hiểu Bonsai Reader"}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </NextLink>
        </div>

        <div className="lg:col-span-6 rounded-3xl bg-card p-8 sm:p-10 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              <GitBranch className="h-4 w-4" aria-hidden="true" />
              <span>GitVN · Beta</span>
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {isEn ? "Code hosting & developer activity." : "Lưu trữ mã nguồn & hoạt động phát triển."}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {isEn
                ? "Repository management and commit streams connected to VNTEZ identity."
                : "Quản lý repository và dòng hoạt động kỹ thuật tích hợp định danh VNTEZ."}
            </p>
          </div>
          <NextLink href="/docs/gitvn" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
            <span>{isEn ? "View GitVN Docs" : "Xem tài liệu GitVN"}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </NextLink>
        </div>

        <div className="lg:col-span-12 rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 p-8 sm:p-10 space-y-4">
            <span className="text-xs font-medium text-primary">
              {isEn ? "Business Software · Available" : "Phần mềm doanh nghiệp · Khả dụng"}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground">BMAN POS</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {isEn
                ? "Offline-first retail checkout designed to keep stores running without interruption."
                : "Phần mềm bán hàng tại quầy hoạt động liên tục ngay cả khi mất kết nối mạng."}
            </p>
            <Link href="/solutions" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              <span>{isEn ? "Explore Solutions" : "Xem giải pháp doanh nghiệp"}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-7 relative aspect-[16/9] w-full">
            <Image src="/images/bman-pos.webp" alt="BMAN POS" fill sizes="(max-width: 1024px) 100vw, 58vw" className="object-cover object-center" />
          </div>
        </div>
      </div>
    </section>
  )
}
