import type { Locale } from "../index";
import en from "./en.json";

export type WebMessages = typeof en;

const messages = {
  en: () => import("./en.json").then((module) => module.default),
  vi: () => import("./vi.json").then((module) => module.default),
  zh: () => import("./zh.json").then((module) => module.default),
  ja: () => import("./ja.json").then((module) => module.default),
} satisfies Record<Locale, () => Promise<WebMessages>>;

export function getWebMessages(locale: Locale): Promise<WebMessages> {
  return messages[locale]();
}
