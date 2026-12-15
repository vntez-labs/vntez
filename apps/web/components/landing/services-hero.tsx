import Image from "next/image"
import { ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"

export function ServicesHero({ isEn }: { isEn: boolean }) {
  return (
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

  )
}
