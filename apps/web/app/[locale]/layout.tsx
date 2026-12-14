import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono, Manrope } from "next/font/google"
import { notFound } from "next/navigation"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server"
import "@workspace/ui/globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@workspace/auth/provider"
import { getServerSession } from "@workspace/auth/server"
import { cn } from "@workspace/ui/lib/utils"
import { Header } from "@/components/landing/header"
import { Footer } from "@/components/landing/footer"
import { FloatingContact } from "@/components/landing/floating-contact"
import { TopProgressBar } from "@workspace/ui/components/top-progress-bar"
import { Toaster } from "@workspace/ui/components/toaster"
import { routing } from "@/i18n/routing"

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
  display: "swap",
})

const manrope = Manrope({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-display",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-mono",
  display: "swap",
})

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  colorScheme: "dark light",
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const safeLocale = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale
  const t = await getTranslations({ locale: safeLocale, namespace: "Metadata" })

  return {
    metadataBase: new URL("https://vntez.net"),
    title: {
      default: t("title"),
      template: "%s | VNTEZ",
    },
    description: t("description"),
    keywords: [
      "VNTEZ",
      "vntez.net",
      "VNTEZ Cloud",
      "VNTEZ IAM",
      "Edge S3 Storage",
      "BMAN POS",
      "Offline-First SQLite",
      "Workers Hub",
      "SoloType",
      "Pomoduo",
      "Bonsai Reader",
    ],
    authors: [
      { name: "VNTEZ", url: "https://vntez.net" },
      { name: "hnamhocit", url: "https://github.com/hnamhocit" },
    ],
    creator: "hnamhocit",
    publisher: "VNTEZ",
    icons: {
      icon: [{ url: "/favicon.png?v=3", type: "image/png", sizes: "32x32" }],
      shortcut: "/favicon.ico?v=3",
      apple: [{ url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/manifest.webmanifest",
    openGraph: {
      type: "website",
      locale: safeLocale === "en" ? "en_US" : "vi_VN",
      url: `https://vntez.net/${safeLocale}`,
      siteName: "VNTEZ",
      title: t("title"),
      description: t("description"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      creator: "@hnamhocit",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: `https://vntez.net/${safeLocale}`,
      languages: {
        vi: "https://vntez.net/vi",
        en: "https://vntez.net/en",
        "x-default": "https://vntez.net/vi",
      },
    },
  }
}

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://vntez.net/#organization",
      name: "VNTEZ",
      url: "https://vntez.net",
      logo: "https://vntez.net/logo.png",
      sameAs: ["https://github.com/hnamhocit", "https://facebook.com/hnamhocit"],
    },
    {
      "@type": "WebSite",
      "@id": "https://vntez.net/#website",
      url: "https://vntez.net",
      name: "VNTEZ",
      publisher: { "@id": "https://vntez.net/#organization" },
    },
  ],
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  setRequestLocale(locale)

  const [messages, session] = await Promise.all([
    getMessages(),
    getServerSession(),
  ])

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        inter.variable,
        manrope.variable,
        jetbrainsMono.variable,
        "font-sans antialiased selection:bg-primary/20 selection:text-primary"
      )}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        spellCheck={false}
        className="min-h-screen bg-background text-foreground antialiased font-sans transition-colors duration-200"
      >
        <NextIntlClientProvider messages={messages}>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <AuthProvider initialUser={session.user}>
              <TopProgressBar />
              <Toaster />
              <div className="min-h-screen flex flex-col bg-background text-foreground antialiased font-sans transition-colors duration-200">
                <Header />
                <div className="flex-1">{children}</div>
                <Footer />
                <FloatingContact />
              </div>
            </AuthProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
