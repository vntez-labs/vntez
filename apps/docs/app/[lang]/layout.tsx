import "@/app/global.css";
import { RootProvider } from "fumadocs-ui/provider/next";
import { defineI18nUI } from "fumadocs-ui/i18n";
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { i18n } from "@/lib/i18n";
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

const { provider } = defineI18nUI(i18n, {
  en: {
    displayName: "English",
  },
  vi: {
    displayName: "Tiếng Việt",
    search: "Tìm kiếm tài liệu",
    searchNoResult: "Không tìm thấy kết quả phù hợp",
    toc: "Trong trang này",
    tocNoHeadings: "Không có mục lục",
    lastUpdate: "Cập nhật lần cuối",
    chooseLanguage: "Chọn ngôn ngữ",
    nextPage: "Trang tiếp theo",
    previousPage: "Trang trước",
    chooseTheme: "Giao diện",
    editOnGithub: "Chỉnh sửa trên GitHub",
  },
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = rawLang === "vi" ? "vi" : "en";
  const title = lang === "vi" ? "Tài liệu VNTEZ" : "VNTEZ Docs";
  const description =
    lang === "vi"
      ? "Tài liệu tích hợp, API và SDK cho hạ tầng Cloud và sản phẩm số VNTEZ."
      : "Integration guides, APIs, and SDKs for VNTEZ Cloud infrastructure and digital products.";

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

export default async function RootLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;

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
