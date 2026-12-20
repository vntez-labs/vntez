import { defineRouting } from "next-intl/routing"
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@workspace/langs"

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
})

export type AppLocale = Locale
