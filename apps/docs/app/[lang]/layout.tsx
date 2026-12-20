import "@/app/global.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { defineI18nUI } from "fumadocs-ui/i18n";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { docsUiTranslations, getDocsMessages } from "@workspace/langs/docs";
import { getLocale, i18n, LOCALES } from "@/lib/i18n";
import { createDocsPageMetadata, DOCS_SITE_URL } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
});

const manrope = Manrope({
  subsets: ["latin", "vietnamese"],
  variable: "--font-manrope",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-jetbrains-mono",
});

const { provider } = defineI18nUI(i18n, docsUiTranslations);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = getLocale(rawLang);
  const { metadata } = await getDocsMessages(lang);
  const { title, description } = metadata;

  return {
    ...createDocsPageMetadata({ title, description, lang, path: `/${lang}`, type: "website" }),
    metadataBase: new URL(DOCS_SITE_URL),
    title: { default: title, template: "%s — VNTEZ Docs" },
    icons: {
      icon: "/favicon.png",
      apple: "/apple-touch-icon.png",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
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
