"use client"

import { useState, useEffect } from "react"
import NextLink from "next/link"
import { IconMenu as Menu, IconX as X } from "@workspace/ui/icons"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { VntezLogo } from "@workspace/ui/components/vntez-logo"
import { ThemeToggle } from "@/features/marketing/ui/theme-toggle"
import { HeaderUserMenu } from "@/features/marketing/ui/header-user-menu"
import { LanguageSwitcher } from "@/features/marketing/ui/language-switcher"

const NAV_ITEMS = [
  { key: "cloud", href: "/cloud", externalDocs: false },
  { key: "solutions", href: "/solutions", externalDocs: false },
  { key: "products", href: "/products", externalDocs: false },
  { key: "services", href: "/services", externalDocs: false },
  { key: "docs", href: "/docs", externalDocs: true },
  { key: "about", href: "/about", externalDocs: false },
] as const

export function Header() {
  const t = useTranslations("Nav")
  const pathname = usePathname()
  const isHome = pathname === "/"
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  const hasSolidBg = scrolled || mobileMenuOpen

  return (
    <header
      className={`${
        isHome ? "fixed inset-x-0" : "sticky"
      } top-0 z-50 border-b transition-all duration-300 ${
        hasSolidBg
          ? "bg-white/95 dark:bg-background/90 backdrop-blur-xl border-border/50"
          : "bg-transparent border-transparent"
      }`}
    >
      <div className="vntez-container h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          aria-label="VNTEZ Home"
          className="flex items-center gap-2 shrink-0 group transition-opacity hover:opacity-80"
        >
          <VntezLogo size={28} />
          <span className="font-display font-bold text-lg tracking-tight text-foreground">
            vntez
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`)
            const cls = `text-[13px] font-medium transition-colors whitespace-nowrap ${
              isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`

            if (item.externalDocs) {
              return (
                <NextLink key={item.href} href={item.href} className={cls}>
                  {t(item.key)}
                </NextLink>
              )
            }
            return (
              <Link key={item.href} href={item.href} className={cls}>
                {t(item.key)}
              </Link>
            )
          })}
        </nav>

        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <LanguageSwitcher />
          <ThemeToggle />
          <HeaderUserMenu />
        </div>

        <div className="flex lg:hidden items-center gap-1.5">
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 text-foreground rounded-full hover:bg-card transition-colors"
            aria-label={mobileMenuOpen ? t("closeMenu") : t("openMenu")}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-background/95 backdrop-blur-xl px-6 py-5 space-y-2">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) =>
              item.externalDocs ? (
                <NextLink
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  {t(item.key)}
                </NextLink>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  {t(item.key)}
                </Link>
              )
            )}
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2.5 text-sm font-medium text-foreground hover:text-primary transition-colors"
            >
              {t("contact")}
            </Link>
          </nav>

          <div className="pt-3 border-t border-border/50 flex items-center justify-between">
            <HeaderUserMenu />
          </div>
        </div>
      )}
    </header>
  )
}
