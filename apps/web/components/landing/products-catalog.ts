export type ProductCategory = "all" | "consumer" | "business" | "cloud"

export interface CatalogProduct {
  id: string
  name: string
  category: Exclude<ProductCategory, "all">
  platform: string
  status: "generally-available" | "beta" | "in-development" | "planned"
  description: { vi: string; en: string }
  href: string
  external?: boolean
  accentColor: string
}

export const CATALOG_ITEMS: CatalogProduct[] = [
  {
    id: "solotype", name: "SoloType", category: "consumer", platform: "Web",
    status: "generally-available",
    description: {
      vi: "Ứng dụng luyện gõ phím tiếng Việt có dấu và chế độ luyện cú pháp lập trình.",
      en: "Focused typing practice supporting Vietnamese diacritics and programming syntax.",
    },
    href: "/docs/solotype", accentColor: "#38BDF8",
  },
  {
    id: "pomoduo", name: "Pomoduo", category: "consumer", platform: "Web",
    status: "generally-available",
    description: {
      vi: "Không gian làm việc tập trung theo phiên thời gian với đồng bộ cài đặt qua VNTEZ.",
      en: "Calm Pomodoro focus workspace with cross-device preference sync via VNTEZ.",
    },
    href: "/case-studies", accentColor: "#EA580C",
  },
  {
    id: "bonsai-reader", name: "Bonsai Reader", category: "consumer", platform: "Web",
    status: "beta",
    description: {
      vi: "Trình đọc tài liệu và ghi chú tối giản, lưu trữ tài liệu cá nhân qua Edge Storage.",
      en: "Minimalist editorial reader storing personal documents via Edge Storage.",
    },
    href: "/docs/bonsai-reader", accentColor: "#10B981",
  },
  {
    id: "gitvn", name: "GitVN", category: "consumer", platform: "Web · CLI",
    status: "beta",
    description: {
      vi: "Không gian lưu trữ mã nguồn và theo dõi hoạt động phát triển cho lập trình viên.",
      en: "Source repository and engineering activity workspace for developers.",
    },
    href: "/docs/gitvn", accentColor: "#6366F1",
  },
  {
    id: "bman-pos", name: "BMAN POS", category: "business", platform: "Desktop · Web",
    status: "generally-available",
    description: {
      vi: "Phần mềm bán hàng tại quầy hoạt động liên tục ngay cả khi mất kết nối Internet.",
      en: "Offline-first retail point-of-sale that keeps checkout running without internet.",
    },
    href: "/solutions", accentColor: "#0071E3",
  },
  {
    id: "vntez-iam", name: "VNTEZ IAM", category: "cloud", platform: "Cloud · OIDC",
    status: "generally-available",
    description: {
      vi: "Cổng định danh tập trung OAuth 2.0 PKCE, JWKS RS256 và phân quyền theo ứng dụng.",
      en: "Centralized OAuth 2.0 PKCE, RS256 JWKS and app-scoped RBAC identity gateway.",
    },
    href: "https://vntez-iam.vercel.app", external: true, accentColor: "#2997FF",
  },
  {
    id: "edge-storage", name: "Edge Storage", category: "cloud", platform: "S3 API",
    status: "generally-available",
    description: {
      vi: "Lưu trữ đối tượng tương thích chuẩn AWS S3 cho hình ảnh, hóa đơn và tài liệu.",
      en: "AWS S3-compatible object storage for media, invoices and application assets.",
    },
    href: "/cloud", accentColor: "#10B981",
  },
  {
    id: "workers-hub", name: "Workers Hub", category: "cloud", platform: "Telemetry",
    status: "in-development",
    description: {
      vi: "Thu thập log, độ trễ endpoint và lỗi runtime cho các ứng dụng trong hệ sinh thái.",
      en: "Runtime error inspection, endpoint latency and trace observability.",
    },
    href: "/docs/workers-hub", accentColor: "#A78BFA",
  },
]

export function statusLabel(status: CatalogProduct["status"], isEn: boolean): string {
  switch (status) {
    case "generally-available": return isEn ? "Available" : "Khả dụng"
    case "beta": return "Beta"
    case "in-development": return isEn ? "In development" : "Đang phát triển"
    case "planned": return isEn ? "Planned" : "Định hướng"
  }
}
