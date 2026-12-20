import type { Metadata } from "next";
import { getLocale, getOpenGraphLocale, LOCALES, withLocale } from "@workspace/langs";
import { PUBLIC_CONFIG } from "@workspace/common/public-config";

export const DOCS_SITE_URL = process.env.NODE_ENV === "development"
  ? "http://localhost:3004"
  : PUBLIC_CONFIG.urls.docs;

export function getDocsPreviewImageUrl({
  title,
  description,
  lang,
}: {
  title: string;
  description: string;
  lang: string;
}) {
  const imageUrl = new URL("/api/og/docs", DOCS_SITE_URL);
  imageUrl.searchParams.set("title", title.slice(0, 120));
  imageUrl.searchParams.set("description", description.slice(0, 200));
  imageUrl.searchParams.set("lang", lang);
  return imageUrl.toString();
}

export function createDocsPageMetadata({
  title,
  description,
  lang,
  path,
  type = "article",
}: {
  title: string;
  description: string;
  lang: string;
  path: string;
  type?: "article" | "website";
}): Metadata {
  const locale = getLocale(lang, "en");
  const canonical = new URL(path, DOCS_SITE_URL).toString();
  const pathWithoutLocale = path.replace(/^\/(en|vi|zh|ja)(?=\/|$)/, "") || "/";
  const languages = Object.fromEntries(
    LOCALES.map((item) => [item, new URL(withLocale(pathWithoutLocale, item), DOCS_SITE_URL).toString()]),
  );
  languages["x-default"] = new URL(withLocale(pathWithoutLocale, "en"), DOCS_SITE_URL).toString();
  const imageUrl = getDocsPreviewImageUrl({ title, description, lang });
  const image = {
    url: imageUrl,
    width: 1200,
    height: 630,
    alt: `${title} — VNTEZ Docs`,
  };

  return {
    title,
    description,
      alternates: { canonical, languages },
    openGraph: {
      type,
      locale: getOpenGraphLocale(locale),
      url: canonical,
      siteName: "VNTEZ Docs",
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
