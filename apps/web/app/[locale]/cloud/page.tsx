import type { Metadata } from "next"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { CloudPageClient } from "@/features/cloud/ui/cloud-page-client"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.cloud" })
  return createWebPageMetadata({ locale, path: "/cloud", title: `${t("eyebrow")} — ${t("title")}`, description: t("subtitle") })
}

export default async function CloudPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  return <CloudPageClient />
}
