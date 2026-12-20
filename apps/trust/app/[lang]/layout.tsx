import "@/app/global.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { defineI18nUI } from "fumadocs-ui/i18n";
import { getTrustMessages, trustMessagesByLocale, trustUiTranslations } from "@workspace/langs/trust";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getLocale, i18n, LOCALES } from "@/lib/i18n";
import { createTrustPageMetadata } from "@/lib/seo";

const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin", "vietnamese"], variable: "--font-manrope" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--font-jetbrains-mono" });

const { provider } = defineI18nUI(i18n, trustUiTranslations);

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).lang);
  const { metadata } = await getTrustMessages(locale);
  const { title, description } = metadata;
  const pageMetadata = createTrustPageMetadata({ lang: locale, path: "/", title, description, type: "website" });

  return {
    ...pageMetadata,
    title: { default: title, template: `%s — ${title}` },
    icons: { icon: "/favicon.png", apple: "/apple-touch-icon.png" },
  };
}

export default async function RootLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const lang = getLocale((await params).lang);
  return (
    <html
      lang={lang}
      className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <RootProvider i18n={provider(lang)}>{children}</RootProvider>
      </body>
    </html>
  );
}
