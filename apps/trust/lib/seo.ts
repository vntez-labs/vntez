import type { Metadata } from "next";
import { getLocale, getOpenGraphLocale, LOCALES, withLocale } from "@workspace/langs";

const SITE_URL = "https://vntez-trust.vercel.app";

export function createTrustPageMetadata({
  lang: rawLang,
  path,
  title,
  description,
  type = "article",
}: {
  lang: string;
  path: string;
  title: string;
  description: string;
  type?: "article" | "website";
}): Metadata {
  const lang = getLocale(rawLang, "en");
  const canonical = new URL(withLocale(path, lang), SITE_URL).toString();
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [locale, new URL(withLocale(path, locale), SITE_URL).toString()]),
  );
  languages["x-default"] = new URL(withLocale(path, "en"), SITE_URL).toString();
  const imageUrl = new URL("/api/og/trust", SITE_URL);
  imageUrl.searchParams.set("lang", lang);
  imageUrl.searchParams.set("title", title.slice(0, 120));
  imageUrl.searchParams.set("description", description.slice(0, 220));
  const previewUrl = imageUrl.toString();
  const image = { url: previewUrl, width: 1200, height: 630, alt: `${title} — VNTEZ Trust Center` };

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical, languages },
    openGraph: {
      type,
      locale: getOpenGraphLocale(lang),
      url: canonical,
      siteName: "VNTEZ Trust Center",
      title,
      description,
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [previewUrl] },
  };
}
