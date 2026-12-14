import { defineI18n } from "fumadocs-core/i18n";

export const i18n = defineI18n({
  defaultLanguage: "en",
  languages: ["en", "vi"],
  hideLocale: "never",
  parser: "dot",
});

export type Locale = "en" | "vi";

export function withLocale(path: string, locale: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  const stripped = clean.replace(/^\/(en|vi)(?=\/|$)/, "") || "/";
  return stripped === "/" ? `/${locale}` : `/${locale}${stripped}`;
}
