import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { ProductsPageClient } from "@/components/landing/products-page-client"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === "en"
  return {
    title: isEn
      ? "VNTEZ Products — Focused Digital Applications"
      : "VNTEZ Products — Danh mục sản phẩm số",
    description: isEn
      ? "Explore VNTEZ digital applications, business software and cloud tools."
      : "Khám phá các ứng dụng số, phần mềm doanh nghiệp và công cụ Cloud của VNTEZ.",
  }
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  return <ProductsPageClient isEn={locale === "en"} />
}
