import { getRequestConfig } from "next-intl/server"
import { getWebMessages } from "@workspace/langs/web"
import { routing, type AppLocale } from "./routing"

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale
  if (!locale || !routing.locales.includes(locale as AppLocale)) {
    locale = routing.defaultLocale
  }

  return {
    locale,
    messages: await getWebMessages(locale as AppLocale),
  }
})
