import type { Metadata } from "next"
import Image from "next/image"
import { ArrowRight, CheckCircle2, ChevronRight } from "lucide-react"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.solutions" })
  return {
    title: `${t("eyebrow")} — ${t("title")}`,
    description: t("subtitle"),
  }
}

export default async function SolutionsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const isEn = locale === "en"

  const posBenefits = isEn
    ? [
        "Keep ringing up sales and printing receipts even when store internet drops.",
        "Fast counter checkout designed for everyday staff without complex training.",
        "Automatic synchronization once connectivity is restored.",
        "Unified sign-in and receipt archiving backed by VNTEZ Cloud.",
      ]
    : [
        "Tiếp tục lên đơn và in hóa đơn tại quầy ngay cả khi cửa hàng mất kết nối Internet.",
        "Thao tác thu ngân gọn nhẹ, dễ làm quen cho nhân viên bán hàng hằng ngày.",
        "Tự động đồng bộ dữ liệu giao dịch khi đường truyền mạng hoạt động trở lại.",
        "Đăng nhập tập trung và lưu trữ chứng từ an toàn trên VNTEZ Cloud.",
      ]

  const ecosystemStages = isEn
    ? [
        {
          step: "01",
          name: "Retail Checkout (BMAN POS)",
          status: "Available",
          available: true,
          desc: "In-store sales, receipts and local order persistence even offline.",
        },
        {
          step: "02",
          name: "Inventory & Warehouse (WMS)",
          status: "Planned",
          available: false,
          desc: "Multi-branch stock levels reconciled directly with store checkouts.",
        },
        {
          step: "03",
          name: "Logistics & Automation",
          status: "Planned",
          available: false,
          desc: "Coordinated dispatch and internal workflows across branches.",
        },
      ]
    : [
        {
          step: "01",
          name: "Bán hàng tại quầy (BMAN POS)",
          status: "Khả dụng",
          available: true,
          desc: "Ghi nhận đơn hàng, in hóa đơn và bán hàng liên tục ngay cả khi mất mạng.",
        },
        {
          step: "02",
          name: "Quản lý kho (WMS)",
          status: "Định hướng",
          available: false,
          desc: "Theo dõi tồn kho đa chi nhánh và đối soát tự động với dữ liệu bán hàng.",
        },
        {
          step: "03",
          name: "Điều phối & Tự động hóa",
          status: "Định hướng",
          available: false,
          desc: "Kết nối giao nhận và quy trình vận hành nội bộ giữa các điểm bán.",
        },
      ]

  return (
    <main>
      {/* 1. Solutions Hero */}
      <section className="vntez-container pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <p className="text-xs font-medium text-primary">VNTEZ Solutions</p>
            <h1 className="font-display text-[clamp(2.25rem,4.8vw,4rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-foreground">
              {isEn
                ? "Reliable software for everyday store operations."
                : "Phần mềm tin cậy cho vận hành bán lẻ hằng ngày."}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
              {isEn
                ? "Built for business owners and counter teams who need checkout and operations to keep running—regardless of internet stability."
                : "Thiết kế cho chủ cửa hàng và đội ngũ thu ngân cần sự ổn định liên tục tại quầy, không bị gián đoạn bởi sự cố đường truyền."}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-medium text-primary-foreground transition-colors"
              >
                <span>{isEn ? "Request a Demo" : "Đặt lịch trao đổi Demo"}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/case-studies"
                className="inline-flex items-center gap-2 rounded-full bg-card hover:bg-muted px-6 py-3 text-sm font-medium text-foreground transition-colors"
              >
                <span>{isEn ? "View Case Study" : "Xem Case Study"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929]">
            <Image
              src="/images/bman-pos.webp"
              alt="BMAN POS"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 2. Flagship Solution: BMAN POS */}
      <section className="vntez-container pb-20 sm:pb-24">
        <div className="rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-medium text-primary">BMAN POS</span>
              <span className="text-muted-foreground">·</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {isEn ? "Available" : "Khả dụng"}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-foreground">
              {isEn
                ? "Keep selling. Even offline."
                : "Bán hàng liên tục. Kể cả khi mất mạng."}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {isEn
                ? "When store Wi-Fi drops during peak hours, BMAN POS keeps your counter moving without losing a single order."
                : "Khi Wi-Fi cửa hàng chập chờn vào giờ cao điểm, BMAN POS vẫn giữ quầy thu ngân vận hành bình thường mà không thất thoát đơn hàng."}
            </p>

            <details className="rounded-2xl bg-background/70 px-5 py-4 text-sm">
              <summary className="font-medium text-foreground cursor-pointer select-none">
                {isEn
                  ? "Technical implementation details"
                  : "Chi tiết kiến trúc kỹ thuật"}
              </summary>
              <p className="pt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {isEn
                  ? "Under the hood, BMAN POS persists orders locally in embedded SQLite at the terminal and processes an asynchronous sync queue to the central backend once connectivity returns, authenticated via VNTEZ IAM."
                  : "Ở tầng kỹ thuật, BMAN POS lưu giao dịch trực tiếp vào SQLite cục bộ tại máy thu ngân và xử lý hàng đợi đồng bộ bất đồng bộ khi có mạng trở lại, xác thực qua VNTEZ IAM."}
              </p>
            </details>
          </div>

          <div className="lg:col-span-6 min-w-0 space-y-4">
            <h3 className="font-display text-base font-semibold text-foreground">
              {isEn ? "Key operational capabilities" : "Giá trị vận hành cốt lõi"}
            </h3>
            <ul className="space-y-3.5">
              {posBenefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-foreground">
                  <CheckCircle2
                    className="h-4 w-4 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{b}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <span>{isEn ? "Contact us for BMAN POS" : "Liên hệ tư vấn BMAN POS"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Connected Business Ecosystem Workflow */}
      <section className="vntez-container pb-28 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
            {isEn
              ? "From the counter to warehouse and logistics."
              : "Từ quầy thu ngân đến kho vận và giao nhận."}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            {isEn
              ? "BMAN POS is available today; warehouse and logistics modules are planned expansions."
              : "BMAN POS đã sẵn sàng sử dụng; các phân hệ kho vận và điều phối là định hướng mở rộng tiếp theo."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ecosystemStages.map((stage) => (
            <div
              key={stage.step}
              className={`rounded-3xl p-7 space-y-4 ${
                stage.available ? "bg-card" : "bg-card/55"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-muted-foreground">{stage.step}</span>
                <span
                  className={
                    stage.available
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  }
                >
                  {stage.status}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                {stage.name}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {stage.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
