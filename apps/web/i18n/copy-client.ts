"use client";

import { getLocale, type Locale } from "@workspace/langs";
import { useLocale, useMessages } from "next-intl";
import type { WebMessages } from "@workspace/langs/web";
import { resolveWebCopy, type WebCopy } from "./copy";

export function useWebCopy() {
  const messages = useMessages() as unknown as WebMessages;
  const locale: Locale = getLocale(useLocale());

  const copy: WebCopy = (key) => resolveWebCopy(messages, key);
  return { locale, copy };
}
