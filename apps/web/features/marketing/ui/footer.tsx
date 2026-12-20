"use client"

import NextLink from "next/link"
import { useWebCopy } from "@/i18n/copy-client"
import { useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import { VntezLogo } from "@workspace/ui/components/vntez-logo"
import { getConfiguredContactChannels } from "@/features/contact/data/contact-config"

export function Footer() {
  const { copy } = useWebCopy()
  const t = useTranslations("Footer")
  const nav = useTranslations("Nav")
  const channels = getConfiguredContactChannels()

  return (
    <footer className="bg-background py-14 sm:py-16">
      <div className="vntez-container">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12">
          <div className="sm:col-span-2 lg:col-span-4 space-y-4 min-w-0">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <VntezLogo size={24} />
              <span className="font-display font-bold text-base tracking-tight text-foreground">
                vntez
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              {t("description")}
            </p>
            <p className="text-xs font-medium text-foreground">
              Build. Connect. Transform.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3 min-w-0">
            <div className="text-xs font-semibold text-foreground">
              {t("divisionsTitle")}
            </div>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link href="/cloud" className="hover:text-foreground transition-colors">
                  VNTEZ Cloud
                </Link>
              </li>
              <li>
                <Link href="/solutions" className="hover:text-foreground transition-colors">
                  VNTEZ Solutions
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-foreground transition-colors">
                  VNTEZ Products
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-foreground transition-colors">
                  VNTEZ Services
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 min-w-0">
            <div className="text-xs font-semibold text-foreground">
              {t("resourcesTitle")}
            </div>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <NextLink href="/docs" className="hover:text-foreground transition-colors">
                  {t("docs")}
                </NextLink>
              </li>
              <li>
                <Link href="/case-studies" className="hover:text-foreground transition-colors">
                  {copy("Case Studies")}
                </Link>
              </li>
              <li>
                <Link href="/changelog" className="hover:text-foreground transition-colors">
                  {copy("Changelog")}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-foreground transition-colors">
                  {t("blog")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  {t("about")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 min-w-0">
            <div className="text-xs font-semibold text-foreground">
              {copy("Trust & Legal")}
            </div>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link href="/status" className="hover:text-foreground transition-colors">
                  {copy("System Status")}
                </Link>
              </li>
              <li>
                <Link href="/trust" className="hover:text-foreground transition-colors">
                  {copy("Trust Center")}
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-foreground transition-colors">
                  {t("privacy")}
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-foreground transition-colors">
                  {t("terms")}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3 min-w-0">
            <div className="text-xs font-semibold text-foreground">
              {nav("contact")}
            </div>
            <ul className="space-y-2.5 text-xs text-muted-foreground">
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  {t("contact")}
                </Link>
              </li>
              {channels.map((ch) => (
                <li key={ch.id} className="min-w-0">
                  <a
                    href={ch.href}
                    target={ch.external ? "_blank" : undefined}
                    rel={ch.external ? "noreferrer" : undefined}
                    className="hover:text-foreground transition-colors break-words block"
                  >
                    {ch.description}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-border/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} VNTEZ. All rights reserved.</p>
          <p>vntez.net</p>
        </div>
      </div>
    </footer>
  )
}
