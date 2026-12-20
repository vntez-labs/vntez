export const LOCALES = ["en", "vi", "zh", "ja"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "vi";

const INTL_LOCALES: Record<Locale, string> = {
  en: "en-US",
  vi: "vi-VN",
  zh: "zh-CN",
  ja: "ja-JP",
};

const OPEN_GRAPH_LOCALES: Record<Locale, string> = {
  en: "en_US",
  vi: "vi_VN",
  zh: "zh_CN",
  ja: "ja_JP",
};

export function getIntlLocale(locale: Locale): string {
  return INTL_LOCALES[locale];
}

export function getOpenGraphLocale(locale: Locale): string {
  return OPEN_GRAPH_LOCALES[locale];
}

export const LANGUAGE_OPTIONS: ReadonlyArray<{
  code: Locale;
  short: string;
  label: string;
}> = [
  { code: "vi", short: "VI", label: "Tiếng Việt" },
  { code: "en", short: "EN", label: "English" },
  { code: "zh", short: "ZH", label: "简体中文" },
  { code: "ja", short: "JA", label: "日本語" },
];

export function isLocale(value: string): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function getLocale(value: string, fallback: Locale = DEFAULT_LOCALE): Locale {
  return isLocale(value) ? value : fallback;
}

export function withLocale(path: string, locale: Locale): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const localePattern = LOCALES.join("|");
  const stripped = clean.replace(new RegExp(`^/(${localePattern})(?=/|$)`), "") || "/";
  return stripped === "/" ? `/${locale}` : `/${locale}${stripped}`;
}

export function localizedValue(
  locale: Locale,
  values: Partial<Record<Locale, string>> & { en: string },
): string {
  return values[locale] ?? values.en;
}
