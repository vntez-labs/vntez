import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { setRequestLocale } from "next-intl/server"
import { ProductsPageClient } from "@/features/products/ui/products-page-client"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  return createWebPageMetadata({ locale, path: "/products", title: copy("VNTEZ Products — Focused Digital Applications"), description: copy("Explore VNTEZ digital applications, business software and cloud tools.") })
}

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  return <ProductsPageClient />
}
