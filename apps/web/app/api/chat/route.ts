import { NextResponse } from "next/server"
import { CONTACT_DETAILS } from "@/lib/contact-config"

interface ChatRequest {
  message?: string
  locale?: string
}

function buildGuidedReply(query: string, isEn: boolean): string {
  const q = query.toLowerCase()

  if (q.includes("iam") || q.includes("oauth") || q.includes("sso") || q.includes("đăng nhập")) {
    return isEn
      ? "VNTEZ IAM provides centralized OAuth 2.0 PKCE + OpenID Connect authentication with RS256 JWKS and app-scoped RBAC. Status: Generally Available. See /docs or https://vntez-iam.vercel.app."
      : "VNTEZ IAM cung cấp xác thực tập trung OAuth 2.0 PKCE + OpenID Connect, JWKS RS256 và phân quyền RBAC theo từng ứng dụng (trạng thái: Khả dụng). Xem chi tiết tại /docs hoặc https://vntez-iam.vercel.app."
  }

  if (q.includes("pos") || q.includes("bman") || q.includes("bán hàng") || q.includes("offline")) {
    return isEn
      ? "BMAN POS is VNTEZ's Offline-First retail point-of-sale powered by local SQLite so checkout continues without internet. Status: Generally Available. Explore /solutions or /case-studies."
      : "BMAN POS là phần mềm bán hàng Offline-First sử dụng SQLite cục bộ giúp thanh toán không gián đoạn khi mất mạng (trạng thái: Khả dụng). Xem thêm tại /solutions hoặc /case-studies."
  }

  if (
    q.includes("liên hệ") ||
    q.includes("zalo") ||
    q.includes("sđt") ||
    q.includes("phone") ||
    q.includes("facebook") ||
    q.includes("email") ||
    q.includes("contact")
  ) {
    return isEn
      ? `You can reach VNTEZ directly via Zalo / Phone (${CONTACT_DETAILS.phone}), Facebook (facebook.com/hnamhocit), or Email (${CONTACT_DETAILS.email}).`
      : `Bạn có thể liên hệ trực tiếp VNTEZ qua Zalo / SĐT (${CONTACT_DETAILS.phone}), Facebook (facebook.com/hnamhocit) hoặc Email (${CONTACT_DETAILS.email}).`
  }

  if (q.includes("dịch vụ") || q.includes("service") || q.includes("giá") || q.includes("báo giá") || q.includes("quote")) {
    return isEn
      ? "VNTEZ Services covers custom web/mobile development, system & IAM integration, architecture consulting and maintenance. Visit /services to submit a project inquiry or contact us via Zalo 0335574737."
      : "VNTEZ Services nhận phát triển Web/Mobile theo yêu cầu, tích hợp hệ thống & IAM, tư vấn kiến trúc và bảo trì. Bạn có thể gửi yêu cầu tại /services hoặc trao đổi trực tiếp qua Zalo 0335574737."
  }

  if (q.includes("status") || q.includes("trạng thái") || q.includes("uptime")) {
    return isEn
      ? "You can check real-time endpoint probes and monitoring state on /status, or review verified releases on /changelog."
      : "Bạn có thể kiểm tra tình trạng endpoint và phạm vi giám sát thực tế tại /status, hoặc xem lịch sử phát hành tại /changelog."
  }

  return isEn
    ? `VNTEZ operates across Cloud (IAM, Edge Storage), Solutions (BMAN POS), Products (SoloType, Pomoduo, Bonsai Reader) and Engineering Services. Ask about any product, or reach us directly via Zalo ${CONTACT_DETAILS.phone} / ${CONTACT_DETAILS.email}.`
    : `VNTEZ phát triển 4 mảng: Cloud (IAM, Edge Storage), Giải pháp (BMAN POS), Sản phẩm số (SoloType, Pomoduo, Bonsai Reader) và Dịch vụ kỹ thuật. Bạn muốn tìm hiểu mảng nào, hoặc liên hệ trực tiếp Zalo ${CONTACT_DETAILS.phone} / ${CONTACT_DETAILS.email}.`
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ChatRequest
    const message = (body.message ?? "").trim()
    const isEn = body.locale === "en"

    if (!message || message.length > 1000) {
      return NextResponse.json(
        { error: isEn ? "Please enter a valid message." : "Vui lòng nhập nội dung hợp lệ." },
        { status: 400 }
      )
    }

    const reply = buildGuidedReply(message, isEn)
    return NextResponse.json({
      reply,
      mode: "guided",
    })
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
