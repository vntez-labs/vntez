import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { IconMail as Mail, IconPhone as Phone } from "@workspace/ui/icons"
import { getTranslations, setRequestLocale } from "next-intl/server"
import {
  CONTACT_DETAILS,
  getConfiguredContactChannels,
} from "@/features/contact/data/contact-config"
import { FacebookBrandLogo, ZaloBrandLogo } from "@/features/marketing/ui/brand-icons"
import { ProjectInquiryForm } from "@/features/services/ui/project-inquiry-form"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Contact" })
  return createWebPageMetadata({ locale, path: "/contact", title: t("title"), description: t("subtitle") })
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "Contact" })
  const channels = getConfiguredContactChannels()
  const topics = t.raw("topics") as string[]

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-16">
      <header className="space-y-4 max-w-2xl">
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {t("title")}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {t("subtitle")}
        </p>
      </header>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {channels.map((ch) => (
          <a
            key={ch.id}
            href={ch.href}
            target={ch.external ? "_blank" : undefined}
            rel={ch.external ? "noreferrer" : undefined}
            className="rounded-2xl bg-card p-6 flex items-start gap-4 hover:bg-accent transition-colors"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-background text-primary">
              {ch.id === "facebook" ? (
                <FacebookBrandLogo className="h-6 w-6" />
              ) : ch.id === "zalo" ? (
                <ZaloBrandLogo className="h-6 w-6" />
              ) : ch.id === "phone" ? (
                <Phone className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Mail className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="font-display text-base font-semibold text-foreground">
                {ch.id === "phone" ? copy("Phone") : ch.label}
              </div>
              <div className="text-sm text-muted-foreground truncate">
                {ch.description}
              </div>
            </div>
          </a>
        ))}
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-5">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {t("topicsTitle")}
          </h2>
          <ul className="space-y-3 text-sm text-muted-foreground">
            {topics.map((topic) => (
              <li key={topic} className="flex items-start gap-3">
                <span className="mt-2 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                <span>{topic}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 text-xs text-muted-foreground">
            {t("supportTitle")}:{" "}
            <a href={`mailto:${CONTACT_DETAILS.supportEmail}`} className="text-primary hover:underline">
              {CONTACT_DETAILS.supportEmail}
            </a>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ProjectInquiryForm />
        </div>
      </section>
    </main>
  )
}
