import type { Metadata } from "next"
import { getLocale, getOpenGraphLocale, LOCALES, withLocale } from "@workspace/langs"

const SITE_URL = "https://vntez.net"

export function getWebPreviewImageUrl({
  locale,
  title,
  description,
}: {
  locale: string
  title: string
  description: string
}): string {
  const imageUrl = new URL("/api/og/web", SITE_URL)
  imageUrl.searchParams.set("lang", getLocale(locale))
  imageUrl.searchParams.set("title", title.slice(0, 120))
  imageUrl.searchParams.set("description", description.slice(0, 220))
  return imageUrl.toString()
}

export function createWebPageMetadata({
  locale: rawLocale,
  path,
  title,
  description,
  type = "website",
  imageUrl,
}: {
  locale: string
  path: string
  title: string
  description: string
  type?: "website" | "article"
  imageUrl?: string
}): Metadata {
  const locale = getLocale(rawLocale)
  const canonical = new URL(withLocale(path, locale), SITE_URL).toString()
  const localizedAlternates = Object.fromEntries(
    LOCALES.map((item) => [item, new URL(withLocale(path, item), SITE_URL).toString()]),
  )
  localizedAlternates["x-default"] = new URL(withLocale(path, "vi"), SITE_URL).toString()
  const previewUrl = imageUrl ?? getWebPreviewImageUrl({ locale, title, description })
  const image = {
    url: previewUrl,
    width: 1200,
    height: 630,
    alt: `${title} — VNTEZ`,
  }

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical, languages: localizedAlternates },
    openGraph: {
      type,
      locale: getOpenGraphLocale(locale),
      url: canonical,
      siteName: "VNTEZ",
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [previewUrl],
    },
  }
}
