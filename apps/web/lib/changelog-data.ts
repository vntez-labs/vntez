export interface ChangelogEntry {
  id: string
  date: string
  product: string
  version: string
  features: { vi: string[]; en: string[] }
  improvements: { vi: string[]; en: string[] }
  fixes: { vi: string[]; en: string[] }
  breaking: { vi: string[]; en: string[] }
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: "web-2026-12",
    date: "2026-12-14",
    product: "VNTEZ Web",
    version: "2.0.0",
    features: {
      vi: [
        "Hỗ trợ song ngữ Tiếng Việt (/vi) và Tiếng Anh (/en) với next-intl.",
        "Bổ sung các trang minh bạch vận hành: System Status, Changelog, Case Studies và Trust Center.",
        "Thêm biểu mẫu tiếp nhận yêu cầu dự án tại /services và kênh liên hệ Zalo, Facebook, Phone, Email.",
      ],
      en: [
        "Full Vietnamese (/vi) and English (/en) localization powered by next-intl.",
        "Added operational transparency pages: System Status, Changelog, Case Studies and Trust Center.",
        "Added structured project inquiry flow on /services alongside verified Zalo, Facebook, Phone and Email channels.",
      ],
    },
    improvements: {
      vi: [
        "Chuẩn hóa hệ thống lưới 1440px, font Manrope / Inter / JetBrains Mono và giao diện phẳng không border thừa.",
      ],
      en: [
        "Standardized 1440px editorial grid, Manrope / Inter / JetBrains Mono typography and clean borderless surfaces.",
      ],
    },
    fixes: {
      vi: [
        "Khắc phục tràn thanh điều hướng ở màn hình tablet 768px.",
      ],
      en: [
        "Fixed header navigation overflow at 768px tablet viewport.",
      ],
    },
    breaking: {
      vi: [],
      en: [],
    },
  },
  {
    id: "iam-2026-10",
    date: "2026-10-15",
    product: "VNTEZ IAM",
    version: "1.4.0",
    features: {
      vi: [
        "Xác thực OAuth 2.0 PKCE (RFC 7636) và ký JWT RS256 với JWKS công khai.",
        "Phân quyền RBAC tách biệt theo từng ứng dụng (app-scoped audience).",
      ],
      en: [
        "OAuth 2.0 PKCE (RFC 7636) authentication flow and RS256 JWT signing with public JWKS.",
        "App-scoped RBAC authorization isolating permissions per registered application.",
      ],
    },
    improvements: {
      vi: [
        "Tinh gọn giao diện đăng nhập Social Login và tài liệu tích hợp cho lập trình viên.",
      ],
      en: [
        "Streamlined Social Login experience and developer integration documentation.",
      ],
    },
    fixes: {
      vi: [],
      en: [],
    },
    breaking: {
      vi: [],
      en: [],
    },
  },
]
