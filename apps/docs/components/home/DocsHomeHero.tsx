import Link from "next/link";
import { ArrowRight, Terminal } from "lucide-react";
import { HomeSearchButton } from "@/components/HomeSearchButton";
import { HeroArchitectureSvg } from "@/components/home/HeroArchitectureSvg";
import { withLocale } from "@/lib/i18n";

export function DocsHomeHero({ locale, isVi }: { locale: string; isVi: boolean }) {
  return (
      <section className="w-full bg-gradient-to-b from-[#0078D4]/[0.045] via-transparent to-transparent dark:from-[#60A5FA]/[0.06]">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[clamp(2.25rem,4.5vw,3.35rem)] font-bold tracking-tight text-fd-foreground leading-[1.06]">
              {isVi
                ? "Xây dựng những điều thực sự có giá trị."
                : "Build something that matters."}
            </h1>
            <p className="text-base sm:text-lg text-fd-secondary-foreground max-w-xl leading-relaxed">
              {isVi
                ? "Tích hợp định danh, lưu trữ và dịch vụ số vào ứng dụng của bạn trên nền tảng VNTEZ."
                : "Integrate identity, storage and digital services into your applications with VNTEZ."}
            </p>

            <div className="pt-1">
              <HomeSearchButton
                label={
                  isVi
                    ? "Tìm kiếm tài liệu, endpoint, hướng dẫn..."
                    : "Search docs, endpoints, guides..."
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={withLocale("/docs/cloud/vntez-iam/quickstart", locale)}
                className="inline-flex items-center gap-2 rounded-xl bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground hover:opacity-90 transition-opacity"
              >
                <span>{isVi ? "Bắt đầu ngay" : "Get started"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={withLocale("/api-reference", locale)}
                className="inline-flex items-center gap-2 rounded-xl bg-fd-secondary px-5 py-2.5 text-sm font-medium text-fd-foreground hover:bg-fd-secondary/80 transition-colors"
              >
                <Terminal className="h-4 w-4" />
                <span>{isVi ? "Tài liệu API" : "API reference"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <HeroArchitectureSvg />
          </div>
        </div>
      </section>

  );
}
