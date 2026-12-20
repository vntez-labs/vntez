import { NextResponse } from "next/server"
import { getLocale } from "@workspace/langs"
import { getWebMessages } from "@workspace/langs/web"
import { resolveWebCopy, formatWebCopy, type WebCopy } from "@/i18n/copy"
import { CONTACT_DETAILS } from "@/features/contact/data/contact-config"

interface ChatRequest {
  message?: string
  locale?: string
}

function buildGuidedReply(query: string, copy: WebCopy): string {
  const q = query.toLowerCase()

  if (q.includes("iam") || q.includes("oauth") || q.includes("sso") || q.includes("đăng nhập") || q.includes("身份") || q.includes("認証")) {
    return copy("VNTEZ IAM provides centralized OAuth 2.0 PKCE + OpenID Connect authentication with RS256 JWKS and app-scoped RBAC. Status: Generally Available. See /docs or https://vntez-iam.vercel.app.")
  }

  if (q.includes("pos") || q.includes("bman") || q.includes("bán hàng") || q.includes("offline") || q.includes("收银") || q.includes("レジ")) {
    return copy("BMAN POS is VNTEZ's Offline-First retail point-of-sale powered by local SQLite so checkout continues without internet. Status: Generally Available. Explore /solutions or /case-studies.")
  }

  if (
    q.includes("liên hệ") ||
    q.includes("zalo") ||
    q.includes("sđt") ||
    q.includes("phone") ||
    q.includes("facebook") ||
    q.includes("email") ||
    q.includes("contact")
    || q.includes("联系")
    || q.includes("連絡")
  ) {
    return formatWebCopy(copy, "You can reach VNTEZ directly via Zalo / Phone ({phone}), Facebook (facebook.com/hnamhocit), or Email ({email}).", { phone: CONTACT_DETAILS.phone, email: CONTACT_DETAILS.email })
  }

  if (q.includes("dịch vụ") || q.includes("service") || q.includes("giá") || q.includes("báo giá") || q.includes("quote") || q.includes("服务") || q.includes("サービス") || q.includes("料金")) {
    return copy("VNTEZ Services covers custom web/mobile development, system & IAM integration, architecture consulting and maintenance. Visit /services to submit a project inquiry or contact us via Zalo 0335574737.")
  }

  if (q.includes("status") || q.includes("trạng thái") || q.includes("uptime") || q.includes("状态") || q.includes("稼働")) {
    return copy("You can check real-time endpoint probes and monitoring state on /status, or review verified releases on /changelog.")
  }

  return formatWebCopy(copy, "VNTEZ operates across Cloud (IAM, Edge Storage), Solutions (BMAN POS), Products (SoloType, Pomoduo, Bonsai Reader) and Engineering Services. Ask about any product, or reach us directly via Zalo {phone} / {email}.", { phone: CONTACT_DETAILS.phone, email: CONTACT_DETAILS.email })
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequest
    const message = (body.message ?? "").trim()
    const locale = getLocale(body.locale ?? "en")
    const messages = await getWebMessages(locale)
    const copy: WebCopy = (key) => resolveWebCopy(messages, key)

    if (!message || message.length > 1000) {
      return NextResponse.json(
        { error: copy("Please enter a valid message.") },
        { status: 400 }
      )
    }

    const reply = buildGuidedReply(message, copy)
    return NextResponse.json({
      reply,
      mode: "guided",
    })
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
