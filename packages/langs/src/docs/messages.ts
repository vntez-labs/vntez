import type { Locale } from "../index";
import en from "./en.json";
import vi from "./vi.json";
import zh from "./zh.json";
import ja from "./ja.json";

export type DocsMessages = typeof en;

export const docsUiTranslations = {
  en: en.ui,
  vi: vi.ui,
  zh: zh.ui,
  ja: ja.ui,
};

export const docsMessagesByLocale = { en, vi, zh, ja };

const messages = {
  en: () => import("./en.json").then((module) => module.default),
  vi: () => import("./vi.json").then((module) => module.default),
  zh: () => import("./zh.json").then((module) => module.default),
  ja: () => import("./ja.json").then((module) => module.default),
} satisfies Record<Locale, () => Promise<DocsMessages>>;

export function getDocsMessages(locale: Locale): Promise<DocsMessages> {
  return messages[locale]();
}
