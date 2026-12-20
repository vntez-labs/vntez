import { defineI18n } from "fumadocs-core/i18n";
import {
  getLocale as resolveLocale,
  LOCALES,
  localizedValue,
  withLocale as addLocale,
  type Locale,
} from "@workspace/langs";

export const i18n = defineI18n({
  defaultLanguage: "en",
  languages: [...LOCALES],
  hideLocale: "never",
  parser: "dot",
});

export { LOCALES, localizedValue };
export type { Locale };

export function getLocale(value: string): Locale {
  return resolveLocale(value, "en");
}

export function withLocale(path: string, locale: string): string {
  return addLocale(path, getLocale(locale));
}
