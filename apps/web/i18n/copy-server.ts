import { getMessages } from "next-intl/server";
import { getLocale, type Locale } from "@workspace/langs";
import type { WebMessages } from "@workspace/langs/web";
import { resolveWebCopy, type WebCopy } from "./copy";

export async function getServerWebCopy(rawLocale: string) {
  const locale: Locale = getLocale(rawLocale);
  const messages = (await getMessages({ locale })) as unknown as WebMessages;
  const copy: WebCopy = (key) => resolveWebCopy(messages, key);
  return { locale, copy };
}
