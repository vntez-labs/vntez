import type { Metadata } from "next"
import { IconFileText } from "@workspace/ui/icons"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { getIntlLocale, getLocale } from "@workspace/langs"
import { formatIsoDate } from "@workspace/common"
import { Link } from "@/i18n/navigation"
import { fetchRootLegalDoc } from "@/lib/supabase-legal"
import { BlogMarkdownReader } from "../../../features/blog/ui/post/blog-markdown-reader"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).locale)
  const t = await getTranslations({ locale, namespace: "LegalPages" })
  return createWebPageMetadata({ locale, path: "/terms", title: `${t("termsTitle")} — VNTEZ`, description: t("termsCompliance") })
}

export default async function TermsPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = getLocale((await params).locale)
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "LegalPages" })
  const doc = await fetchRootLegalDoc(["terms", "terms-of-service"])

  return <div className="mx-auto max-w-4xl px-6 py-16 sm:py-24 space-y-12">
    <div className="space-y-4 border-b border-black/[0.06] dark:border-white/[0.06] pb-8">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#E5484D]/10 px-3 py-1 text-xs font-mono font-bold uppercase tracking-wider text-[#E5484D]"><IconFileText className="size-4" /><span>{t("termsBadge")}</span></div>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-white">{t("termsTitle")}</h1>
      <p className="text-sm text-zinc-500 font-mono">{t("version")} {doc?.version || "2.5.0"} · {t("effective")} {formatIsoDate(doc?.effectiveDate || "2026-01-01", getIntlLocale(locale))} · {t("termsCompliance")}</p>
    </div>
    {doc?.content ? <BlogMarkdownReader content={doc.content} /> : <div className="space-y-6 text-sm text-zinc-700 dark:text-zinc-300"><p>{t("syncing")}</p></div>}
    <div className="pt-6 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-xs text-zinc-500"><Link href="/" className="text-[#E5484D] font-semibold hover:underline">← {t("home")}</Link><Link href="/privacy" className="hover:underline">{t("seePrivacy")} →</Link></div>
  </div>
}
