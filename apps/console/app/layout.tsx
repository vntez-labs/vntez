import type { Metadata, Viewport } from "next"
import { Inter, JetBrains_Mono, Manrope } from "next/font/google"
import "@workspace/ui/globals.css"
import "./console.css"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { AuthProvider } from "@workspace/auth/provider"
import { sidebarPreferenceScript } from "@/lib/sidebar-preference"
import { cn } from "@workspace/ui/lib/utils"
import { TopProgressBar } from "@workspace/ui/components/top-progress-bar"
import { Toaster } from "@workspace/ui/components/toaster"
import { QueryProvider } from "@/components/providers/query-provider"
import { AnalyticsRouteTracker } from "@/components/analytics/route-tracker"

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
})
const manrope = Manrope({
  weight: ["500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-manrope",
  display: "swap",
})
const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin", "vietnamese"],
  variable: "--font-jetbrains-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://vntez-console.vercel.app"),
  title: {
    default: "VNTEZ Console — Infrastructure, under control.",
    template: "%s — VNTEZ Console",
  },
  description:
    "Manage VNTEZ applications, identity, cloud storage, and platform operations from one secure workspace.",
  icons: {
    icon: [{ url: "/favicon.png?v=3", type: "image/png", sizes: "32x32" }],
    shortcut: "/favicon.ico?v=3",
    apple: [
      { url: "/apple-touch-icon.png?v=2", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://vntez-console.vercel.app",
    siteName: "VNTEZ Console",
    title: "VNTEZ Console — Infrastructure, under control.",
    description:
      "Manage VNTEZ applications, identity, cloud storage, and platform operations from one secure workspace.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "VNTEZ Console — Infrastructure Control Plane",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "VNTEZ Console — Infrastructure, under control.",
    description:
      "Manage VNTEZ applications, identity, cloud storage, and platform operations from one secure workspace.",
    images: ["/opengraph-image"],
  },
  robots: {
    index: false,
    follow: false,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1117" },
  ],
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        inter.variable,
        manrope.variable,
        jetbrainsMono.variable,
        "font-sans antialiased"
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sidebarPreferenceScript }} />
      </head>
      <body
        spellCheck={false}
        className="console-ui min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/15 selection:text-primary"
      >
        <ThemeProvider>
          <QueryProvider>
            <TopProgressBar />
            <Toaster />
            <AuthProvider profilePath="/api/profile">
              <AnalyticsRouteTracker />
              {children}
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
