import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { CONTACT_DETAILS } from "@/lib/contact-config"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isEn = locale === "en"
  return {
    title: isEn ? "Trust Center — VNTEZ" : "Trung tâm Tin cậy (Trust Center) — VNTEZ",
    description: isEn
      ? "Data ownership, authentication practices, vulnerability reporting and support policies at VNTEZ."
      : "Chính sách sở hữu dữ liệu, bảo mật xác thực, báo cáo lỗ hổng và hỗ trợ tại VNTEZ.",
  }
}

export default async function TrustPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const isEn = locale === "en"

  const sections = isEn
    ? [
        {
          title: "Data Ownership & Privacy",
          body: "Customer and user data belongs to the respective account or business owner. VNTEZ does not sell personal data to third parties. Review full details in our Privacy Policy.",
        },
        {
          title: "Authentication & Authorization",
          body: "Authentication across VNTEZ applications uses OAuth 2.0 PKCE (RFC 7636) and OpenID Connect with RS256 signed JWTs and app-scoped RBAC boundaries.",
        },
        {
          title: "Data Retention & Deletion",
          body: "Operational logs and session artifacts are retained only as needed for functionality and security. Users may request account or data deletion via official contact channels.",
        },
        {
          title: "Vulnerability Reporting",
          body: `If you discover a security issue in any VNTEZ service, please report it directly to ${CONTACT_DETAILS.email} with reproduction steps so we can investigate promptly.`,
        },
        {
          title: "Certifications & Audits (Under Review)",
          body: "VNTEZ does not claim third-party compliance certifications (such as ISO 27001 or SOC 2) or formal external security audits at this stage.",
        },
        {
          title: "Support & Incident Response",
          body: `Technical support and incident reports are handled directly through ${CONTACT_DETAILS.email}, Zalo (${CONTACT_DETAILS.phone}) and our System Status page.`,
        },
      ]
    : [
        {
          title: "Quyền sở hữu dữ liệu & Quyền riêng tư",
          body: "Dữ liệu người dùng và doanh nghiệp thuộc quyền sở hữu của chủ tài khoản/đơn vị vận hành. VNTEZ không bán dữ liệu cá nhân cho bên thứ ba. Xem chi tiết tại Chính sách bảo mật.",
        },
        {
          title: "Xác thực & Phân quyền",
          body: "Các ứng dụng trong hệ sinh thái VNTEZ sử dụng chuẩn OAuth 2.0 PKCE (RFC 7636), OpenID Connect, token ký RS256 và ranh giới phân quyền RBAC tách biệt theo từng ứng dụng.",
        },
        {
          title: "Lưu giữ & Xóa dữ liệu",
          body: "Dữ liệu phiên và nhật ký kỹ thuật chỉ được lưu giữ trong phạm vi phục vụ vận hành và an toàn hệ thống. Người dùng có thể yêu cầu xóa tài khoản qua kênh liên hệ chính thức.",
        },
        {
          title: "Báo cáo lỗ hổng bảo mật",
          body: `Nếu phát hiện vấn đề bảo mật trên bất kỳ dịch vụ nào của VNTEZ, vui lòng gửi thông tin tái hiện về ${CONTACT_DETAILS.email} để đội ngũ kỹ thuật kiểm tra và xử lý.`,
        },
        {
          title: "Chứng chỉ & Kiểm định (Đang rà soát)",
          body: "Ở giai đoạn hiện tại, VNTEZ không tuyên bố sở hữu chứng chỉ tuân thủ bên thứ ba (như ISO 27001, SOC 2) hay báo cáo kiểm toán bảo mật độc lập.",
        },
        {
          title: "Hỗ trợ & Phản hồi sự cố",
          body: `Yêu cầu hỗ trợ kỹ thuật và báo cáo sự cố được tiếp nhận trực tiếp qua ${CONTACT_DETAILS.email}, Zalo (${CONTACT_DETAILS.phone}) và trang Trạng thái hệ thống.`,
        },
      ]

  return (
    <main className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 pt-16 pb-28 space-y-14">
      <header className="max-w-3xl space-y-4">
        <p className="text-xs font-medium text-primary">Trust Center</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {isEn ? "Security, Privacy & Operational Practices" : "An toàn dữ liệu & Minh bạch vận hành"}
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
          {isEn
            ? "Clear, verifiable documentation of how VNTEZ handles identity, data ownership and technical support."
            : "Thông tin rõ ràng và trung thực về cách VNTEZ bảo vệ danh tính, quyền sở hữu dữ liệu và tiếp nhận hỗ trợ."}
        </p>
      </header>

      <section className="max-w-4xl divide-y divide-border/50">
        {sections.map((sec, idx) => (
          <div key={sec.title} className="py-7 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 items-baseline">
            <h2 className="font-display text-base font-semibold text-foreground">
              <span className="font-mono text-xs text-muted-foreground mr-2.5">0{idx + 1}</span>
              {sec.title}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </section>

      <div className="flex flex-wrap gap-6 text-sm text-primary">
        <Link href="/privacy" className="hover:underline underline-offset-4">
          {isEn ? "Privacy Policy" : "Chính sách bảo mật"} ›
        </Link>
        <Link href="/terms" className="hover:underline underline-offset-4">
          {isEn ? "Terms of Service" : "Điều khoản dịch vụ"} ›
        </Link>
        <Link href="/status" className="hover:underline underline-offset-4">
          {isEn ? "System Status" : "Trạng thái hệ thống"} ›
        </Link>
      </div>
    </main>
  )
}
