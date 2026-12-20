export type ProductCategory = "cloud" | "product";
export type ProductStatus = "available" | "beta" | "in_development" | "planned";

export interface ProductRegistryItem {
  id: string;
  name: string;
  category: ProductCategory;
  status: ProductStatus;
  icon: "shield" | "hard-drive" | "activity" | "store" | "keyboard" | "book-open" | "git-branch";
  description: {
    en: string;
    vi: string;
  };
  docsPath: string;
  supportedLocales: readonly ("en" | "vi")[];
  openApi?: {
    serviceId: string;
    specPath: string;
    publicSpecUrl: string;
    apiRefPath: string;
    openApiVersion: "3.0.3" | "3.1.0";
    apiVersion: string;
    baseUrl: string;
  };
  externalUrl?: string;
}

export const PRODUCT_REGISTRY: readonly ProductRegistryItem[] = [
  {
    id: "vntez-iam",
    name: "VNTEZ IAM",
    category: "cloud",
    status: "available",
    icon: "shield",
    description: {
      en: "OAuth 2.0 PKCE (S256) authentication, OpenID Connect discovery, session logout, and application-scoped RBAC.",
      vi: "Xác thực OAuth 2.0 PKCE (S256), khám phá OpenID Connect, đăng xuất tập trung và phân quyền RBAC theo ứng dụng.",
    },
    docsPath: "/docs/cloud/vntez-iam",
    supportedLocales: ["en", "vi"],
    openApi: {
      serviceId: "vntez-iam",
      specPath: "./public/openapi/vntez-iam.openapi.json",
      publicSpecUrl: "/openapi/vntez-iam.openapi.json",
      apiRefPath: "/api-reference/vntez-iam",
      openApiVersion: "3.1.0",
      apiVersion: "2.0.0",
      baseUrl: "https://iam.hnamhocit.workers.dev",
    },
    externalUrl: "https://vntez-console.vercel.app",
  },
  {
    id: "edge-storage",
    name: "Edge Storage",
    category: "cloud",
    status: "available",
    icon: "hard-drive",
    description: {
      en: "S3-compatible single binary, multipart/form-data, and 4-step chunked upload service backed by Cloudflare R2.",
      vi: "Dịch vụ lưu trữ chuẩn S3 trên Cloudflare R2 hỗ trợ tải tệp đơn, multipart/form-data và tải lên phân mảnh 4 bước.",
    },
    docsPath: "/docs/cloud/edge-storage",
    supportedLocales: ["en", "vi"],
    openApi: {
      serviceId: "edge-storage",
      specPath: "./public/openapi/edge-storage.openapi.json",
      publicSpecUrl: "/openapi/edge-storage.openapi.json",
      apiRefPath: "/api-reference/edge-storage",
      openApiVersion: "3.0.3",
      apiVersion: "1.0.0",
      baseUrl: "https://upload.hnamhocit.workers.dev",
    },
  },
  {
    id: "vntez-analytics",
    name: "VNTEZ Analytics",
    category: "cloud",
    status: "beta",
    icon: "activity",
    description: {
      en: "Explicit browser event collection, project and key management, and a documented ingestion API.",
      vi: "Thu thập event do ứng dụng chủ động chọn, quản lý project/key và API ingest.",
    },
    docsPath: "/docs/cloud/vntez-analytics",
    supportedLocales: ["en", "vi"],
    openApi: {
      serviceId: "vntez-analytics",
      specPath: "./public/openapi/vntez-analytics.openapi.json",
      publicSpecUrl: "/openapi/vntez-analytics.openapi.json",
      apiRefPath: "/api-reference/vntez-analytics",
      openApiVersion: "3.1.0",
      apiVersion: "1",
      baseUrl: "https://analytics.hnamhocit.workers.dev",
    },
  },
  {
    id: "workers-hub",
    name: "Workers Hub",
    category: "cloud",
    status: "beta",
    icon: "activity",
    description: {
      en: "Edge request dispatch, cache invalidation workflows, and runtime telemetry architecture for Cloudflare Workers.",
      vi: "Tài liệu vận hành dispatcher biên, quy trình xóa cache và kiến trúc telemetry cho Cloudflare Workers.",
    },
    docsPath: "/docs/cloud/workers-hub",
    supportedLocales: ["en", "vi"],
  },
  {
    id: "bman-pos",
    name: "BMAN POS",
    category: "product",
    status: "in_development",
    icon: "store",
    description: {
      en: "Offline-first retail point of sale, local checkout continuity, and store operations.",
      vi: "Hệ thống bán lẻ offline-first, duy trì thanh toán khi mất mạng và vận hành cửa hàng.",
    },
    docsPath: "/docs/products/bman-pos",
    supportedLocales: ["en", "vi"],
    externalUrl: "https://vntez.vercel.app/solutions",
  },
  {
    id: "solotype",
    name: "SoloType",
    category: "product",
    status: "available",
    icon: "keyboard",
    description: {
      en: "Touch-typing practice workflows, programming language modes, and VNTEZ IAM profile synchronization.",
      vi: "Hướng dẫn luyện gõ phím, chế độ lập trình và đồng bộ hồ sơ người dùng qua VNTEZ IAM.",
    },
    docsPath: "/docs/products/solotype",
    supportedLocales: ["en", "vi"],
  },
  {
    id: "bonsai-reader",
    name: "Bonsai Reader",
    category: "product",
    status: "available",
    icon: "book-open",
    description: {
      en: "Supported e-book formats, editorial typography controls, and distraction-free reading workflows.",
      vi: "Định dạng sách số hỗ trợ, tùy chỉnh kiểu chữ và không gian đọc tập trung.",
    },
    docsPath: "/docs/products/bonsai-reader",
    supportedLocales: ["en", "vi"],
  },
  {
    id: "gitvn",
    name: "GitVN",
    category: "product",
    status: "available",
    icon: "git-branch",
    description: {
      en: "Kanban delivery boards, engineering wiki documentation, and team collaboration practices.",
      vi: "Quy trình bảng Kanban, tài liệu Wiki kỹ thuật và cộng tác nhóm.",
    },
    docsPath: "/docs/products/gitvn",
    supportedLocales: ["en", "vi"],
  },
] as const;

export function getProductsByCategory(category: ProductCategory): ProductRegistryItem[] {
  return PRODUCT_REGISTRY.filter((p) => p.category === category);
}

export function getApiProducts(): ProductRegistryItem[] {
  return PRODUCT_REGISTRY.filter((p) => Boolean(p.openApi));
}

export function getProductById(id: string): ProductRegistryItem | undefined {
  return PRODUCT_REGISTRY.find((p) => p.id === id);
}
