export interface CaseStudyItem {
  slug: string
  category: "internal" | "client"
  productName: string
  status: "generally-available" | "beta" | "in-development"
  screenshot?: string
  url: string
  title: { vi: string; en: string }
  problem: { vi: string; en: string }
  requirements: { vi: string[]; en: string[] }
  solution: { vi: string; en: string }
  technicalApproach: { vi: string; en: string }
  outcomes: { vi: string; en: string }
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    slug: "bman-pos-offline-first",
    category: "internal",
    productName: "BMAN POS",
    status: "generally-available",
    screenshot: "/images/bman-pos.webp",
    url: "/solutions",
    title: {
      vi: "Vận hành bán lẻ liên tục khi mất kết nối Internet",
      en: "Uninterrupted Retail Checkout During Internet Outages",
    },
    problem: {
      vi: "Các cửa hàng bán lẻ thường bị gián đoạn thanh toán và in hóa đơn khi đường truyền mạng không ổn định.",
      en: "Retail counters frequently stall checkout and receipt printing when internet connectivity drops.",
    },
    requirements: {
      vi: [
        "Ghi nhận đơn hàng tức thời ngay trên thiết bị tại quầy.",
        "Không mất dữ liệu giao dịch khi mất mạng đột ngột.",
        "Tự động đồng bộ khi kết nối được khôi phục.",
      ],
      en: [
        "Instant local order persistence at the counter.",
        "Zero transaction loss during sudden network drops.",
        "Automatic background sync once connectivity returns.",
      ],
    },
    solution: {
      vi: "Thiết kế BMAN POS theo kiến trúc Offline-First với cơ sở dữ liệu SQLite cục bộ và hàng đợi đồng bộ có kiểm soát xung đột.",
      en: "Engineered BMAN POS with an Offline-First architecture backed by local SQLite and a deterministic sync queue.",
    },
    technicalApproach: {
      vi: "SQLite cục bộ tại quầy, hàng đợi đồng bộ bất đồng bộ, xác thực phiên qua VNTEZ IAM và lưu trữ hóa đơn qua Edge Storage.",
      en: "Local counter SQLite storage, asynchronous sync queue, VNTEZ IAM session auth and Edge Storage receipt archiving.",
    },
    outcomes: {
      vi: "Sản phẩm nội bộ đang ở trạng thái Khả dụng (Generally Available); chưa công bố số liệu khách hàng thương mại trên trang này.",
      en: "Internal VNTEZ product in Generally Available status; commercial customer metrics are not published here.",
    },
  },
  {
    slug: "vntez-iam-multi-app-sso",
    category: "internal",
    productName: "VNTEZ IAM",
    status: "generally-available",
    url: "https://vntez-iam.vercel.app",
    title: {
      vi: "Một danh tính duy nhất với ranh giới quyền tách biệt cho từng ứng dụng",
      en: "Single Identity with Isolated Per-Application Permissions",
    },
    problem: {
      vi: "Khi phát triển nhiều ứng dụng độc lập (POS, Web, công cụ cá nhân), việc quản lý tài khoản rời rạc làm tăng rủi ro rò rỉ quyền.",
      en: "Managing separate user tables across independent apps increases maintenance overhead and permission leakage risks.",
    },
    requirements: {
      vi: [
        "Đăng nhập một lần chuẩn OAuth 2.0 PKCE + OpenID Connect.",
        "Mỗi ứng dụng chỉ nhận đúng token và vai trò thuộc phạm vi của mình.",
        "Cho phép dịch vụ backend tự xác minh JWT cục bộ qua JWKS.",
      ],
      en: [
        "Standard OAuth 2.0 PKCE + OpenID Connect single sign-on.",
        "Strict app-scoped token audience and role isolation.",
        "Local JWT verification by resource servers via public JWKS.",
      ],
    },
    solution: {
      vi: "Xây dựng VNTEZ IAM làm cổng định danh trung tâm, phát hành Access Token ký RS256 gắn audience riêng cho từng client.",
      en: "Built VNTEZ IAM as a central identity gateway issuing RS256 JWT access tokens scoped to each client audience.",
    },
    technicalApproach: {
      vi: "OAuth 2.0 PKCE (S256), RS256 JWKS (/.well-known/jwks.json), phân quyền RBAC theo app_id.",
      en: "OAuth 2.0 PKCE (S256), RS256 JWKS (/.well-known/jwks.json) and app-scoped RBAC.",
    },
    outcomes: {
      vi: "Đang vận hành làm nền tảng định danh chung cho các ứng dụng trong hệ sinh thái VNTEZ.",
      en: "Currently operating as the shared identity layer across VNTEZ ecosystem applications.",
    },
  },
]
