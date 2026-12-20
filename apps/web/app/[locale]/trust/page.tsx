import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import { formatWebCopy } from "@/i18n/copy"
import { setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { CONTACT_DETAILS } from "@/features/contact/data/contact-config"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  return createWebPageMetadata({ locale, path: "/trust", title: copy("Trust Center — VNTEZ"), description: copy("Data ownership, authentication practices, vulnerability reporting and support policies at VNTEZ.") })
}

export default async function TrustPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  const sections = [
    {
      title: "Data Ownership & Privacy",
      body: copy("Customer and user data belongs to the respective account or business owner. VNTEZ does not sell personal data to third parties. Review full details in our Privacy Policy."),
    },
    {
      title: "Authentication & Authorization",
      body: copy("Authentication across VNTEZ applications uses OAuth 2.0 PKCE (RFC 7636) and OpenID Connect with RS256 signed JWTs and app-scoped RBAC boundaries."),
    },
    {
      title: "Data Retention & Deletion",
      body: copy("Operational logs and session artifacts are retained only as needed for functionality and security. Users may request account or data deletion via official contact channels."),
    },
    {
      title: "Vulnerability Reporting",
      body: formatWebCopy(copy, "If you discover a security issue in any VNTEZ service, please report it directly to {email} with reproduction steps so we can investigate promptly.", { email: CONTACT_DETAILS.email }),
    },
    {
      title: "Certifications & Audits (Under Review)",
      body: copy("VNTEZ does not claim third-party compliance certifications (such as ISO 27001 or SOC 2) or formal external security audits at this stage."),
    },
    {
      title: "Support & Incident Response",
      body: formatWebCopy(copy, "Technical support and incident reports are handled directly through {email}, Zalo ({phone}) and our System Status page.", { email: CONTACT_DETAILS.email, phone: CONTACT_DETAILS.phone }),
    },
  ]

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-14">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">{copy("Trust Center")}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {copy("Security, Privacy & Operational Practices")}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {copy("Clear, verifiable documentation of how VNTEZ handles identity, data ownership and technical support.")}
        </p>
      </header>

      <section className="max-w-4xl divide-y divide-border/50">
        {sections.map((sec, idx) => (
          <div key={copy(sec.title)} className="py-7 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 items-baseline">
            <h2 className="font-display text-base font-semibold text-foreground">
              <span className="font-mono text-xs text-muted-foreground mr-2.5">0{idx + 1}</span>
              {copy(sec.title)}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-6 text-sm text-primary">
        <Link href="/privacy" className="hover:underline underline-offset-4">
          {copy("Privacy Policy")} ›
        </Link>
        <Link href="/terms" className="hover:underline underline-offset-4">
          {copy("Terms of Service")} ›
        </Link>
        <Link href="/status" className="hover:underline underline-offset-4">
          {copy("System Status")} ›
        </Link>
      </div>
    </main>
  )
}
