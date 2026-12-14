export type ProductLifecycle =
  | "generally-available"
  | "beta"
  | "preview"
  | "in-development"
  | "planned"

export interface ProductEntry {
  id: string
  name: string
  division: "cloud" | "solutions" | "products"
  status: ProductLifecycle
  version: string
  productUrl: string
  docsUrl?: string
  screenshot?: string
  demoAvailable: boolean
  summary: {
    vi: string
    en: string
  }
}

export const PRODUCTS_REGISTRY: ProductEntry[] = [
  {
    id: "vntez-iam",
    name: "VNTEZ IAM",
    division: "cloud",
    status: "generally-available",
    version: "1.4.0",
    productUrl: "https://vntez-iam.vercel.app",
    docsUrl: "/docs",
    demoAvailable: true,
    summary: {
      vi: "Cổng định danh tập trung hỗ trợ OAuth 2.0 PKCE, OpenID Connect, JWKS RS256 và phân quyền RBAC tách biệt theo từng ứng dụng.",
      en: "Centralized identity gateway supporting OAuth 2.0 PKCE, OpenID Connect, JWKS RS256 and app-scoped RBAC.",
    },
  },
  {
    id: "edge-storage",
    name: "Edge Storage",
    division: "cloud",
    status: "generally-available",
    version: "1.2.0",
    productUrl: "/cloud",
    docsUrl: "/docs",
    screenshot: "/images/edge-storage.webp",
    demoAvailable: false,
    summary: {
      vi: "Lưu trữ đối tượng tương thích chuẩn AWS S3 API phục vụ hình ảnh, hóa đơn và tài liệu ứng dụng.",
      en: "AWS S3-compatible object storage for images, invoices and application assets.",
    },
  },
  {
    id: "bman-pos",
    name: "BMAN POS",
    division: "solutions",
    status: "generally-available",
    version: "1.3.0",
    productUrl: "/solutions",
    screenshot: "/images/bman-pos.webp",
    demoAvailable: true,
    summary: {
      vi: "Phần mềm bán hàng tại quầy kiến trúc Offline-First với SQLite cục bộ, tiếp tục xuất hóa đơn ngay cả khi mất kết nối mạng.",
      en: "Offline-First retail point-of-sale backed by local SQLite, keeping checkout running even without internet.",
    },
  },
  {
    id: "solotype",
    name: "SoloType",
    division: "products",
    status: "generally-available",
    version: "1.1.0",
    productUrl: "/products#ecosystem",
    docsUrl: "/docs",
    demoAvailable: true,
    summary: {
      vi: "Ứng dụng luyện gõ phím hỗ trợ tiếng Việt có dấu và chế độ luyện cú pháp lập trình.",
      en: "Focused typing practice application supporting Vietnamese diacritics and programming syntax modes.",
    },
  },
  {
    id: "pomoduo",
    name: "Pomoduo",
    division: "products",
    status: "generally-available",
    version: "1.0.0",
    productUrl: "/products#ecosystem",
    demoAvailable: true,
    summary: {
      vi: "Không gian làm việc tập trung theo phiên thời gian với đồng bộ cài đặt qua tài khoản VNTEZ.",
      en: "Distraction-free focus timer workspace with cross-device preference sync via VNTEZ account.",
    },
  },
  {
    id: "bonsai-reader",
    name: "Bonsai Reader",
    division: "products",
    status: "beta",
    version: "0.9.0-beta",
    productUrl: "/products#storage",
    docsUrl: "/docs",
    demoAvailable: true,
    summary: {
      vi: "Trình đọc tài liệu và ghi chú tối giản, lưu trữ tài liệu cá nhân qua Edge Storage.",
      en: "Minimalist document reader and note workspace storing personal files via Edge Storage.",
    },
  },
  {
    id: "workers-hub",
    name: "Workers Hub",
    division: "cloud",
    status: "in-development",
    version: "0.4.0-dev",
    productUrl: "/cloud",
    docsUrl: "/docs",
    demoAvailable: true,
    summary: {
      vi: "Thu thập telemetry, theo dõi độ trễ endpoint và ghi nhận lỗi runtime cho các ứng dụng trong hệ sinh thái.",
      en: "Telemetry collection, endpoint latency tracking and runtime error inspection across ecosystem apps.",
    },
  },
  {
    id: "managed-databases",
    name: "Managed Databases & Compute",
    division: "cloud",
    status: "planned",
    version: "—",
    productUrl: "/cloud",
    demoAvailable: false,
    summary: {
      vi: "Định hướng mở rộng cơ sở dữ liệu quản lý và nền tảng thực thi compute cho các dự án trong hệ sinh thái.",
      en: "Planned managed database and compute runtime layer for future ecosystem workloads.",
    },
  },
]
