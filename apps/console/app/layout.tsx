import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "@workspace/ui/globals.css"
import "./console.css"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@workspace/auth/provider"
import { sidebarPreferenceScript } from "@/lib/sidebar-preference"
import { cn } from "@workspace/ui/lib/utils"
import { TopProgressBar } from "@workspace/ui/components/top-progress-bar"
import { Toaster } from "@workspace/ui/components/toaster"

const geist = Geist({
  subsets: ["latin", "vietnamese"],
  variable: "--font-geist-sans",
  display: "swap",
  style: ["normal", "italic"],
})
const geistMono = Geist_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL("https://vntez-console.vercel.app"),
  title: {
    default: "VNTEZ Console - Security & Infrastructure Control Plane",
    template: "%s | VNTEZ Console",
  },
  description:
    "Centralized operations and administration console protected by VNTEZ IAM OAuth 2.0 PKCE.",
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
    title: "VNTEZ Console - Security & Infrastructure Control Plane",
    description:
      "Centralized administration console for Edge S3 NVMe storage, OAuth 2.0 PKCE identity, and system telemetry.",
  },
  twitter: {
    card: "summary_large_image",
    title: "VNTEZ Console - Security & Infrastructure Control Plane",
    description:
      "Centralized administration console for Edge S3 NVMe storage, OAuth 2.0 PKCE identity, and system telemetry.",
  },
  robots: {
    index: false,
    follow: false,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
    { media: "(prefers-color-scheme: dark)", color: "#18181B" },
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
        geist.variable,
        geistMono.variable,
        "font-sans antialiased"
      )}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sidebarPreferenceScript }} />
      </head>
      <body
        spellCheck={false}
        className="console-ui min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/20 selection:text-primary"
      >
        <ThemeProvider>
          <TopProgressBar />
          <Toaster />
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
