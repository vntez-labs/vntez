export type LegalDocStatus = "draft" | "published" | "superseded" | "archived";
export type LegalDocType =
  | "terms"
  | "privacy"
  | "aup"
  | "cookies"
  | "identity"
  | "security"
  | "sla"
  | "changelog";

export interface TrustProductEntry {
  id: string;
  name: string;
  category: "cloud" | "business" | "product";
  description: {
    en: string;
    vi: string;
  };
  termsPath: string;
  privacyPath: string;
}

export const TRUST_PRODUCT_REGISTRY: readonly TrustProductEntry[] = [
  {
    id: "vntez-iam",
    name: "VNTEZ IAM",
    category: "cloud",
    description: {
      en: "Centralized OAuth 2.0 PKCE identity provider and application-scoped access control.",
      vi: "Dịch vụ định danh OAuth 2.0 PKCE tập trung và phân quyền theo ứng dụng.",
    },
    termsPath: "/products/vntez-iam/terms",
    privacyPath: "/products/vntez-iam/privacy",
  },
  {
    id: "edge-storage",
    name: "Edge Storage",
    category: "cloud",
    description: {
      en: "S3-compatible object upload and storage service backed by Cloudflare R2.",
      vi: "Dịch vụ lưu trữ đối tượng chuẩn S3 trên hạ tầng Cloudflare R2.",
    },
    termsPath: "/products/edge-storage/terms",
    privacyPath: "/products/edge-storage/privacy",
  },
  {
    id: "workers-hub",
    name: "Workers Hub",
    category: "cloud",
    description: {
      en: "Edge request dispatch, cache invalidation, and operational telemetry.",
      vi: "Điều phối yêu cầu biên, xóa cache và ghi nhận telemetry vận hành.",
    },
    termsPath: "/products/workers-hub/terms",
    privacyPath: "/products/workers-hub/privacy",
  },
  {
    id: "bman",
    name: "BMAN POS",
    category: "business",
    description: {
      en: "Offline-first retail point of sale and store operations software.",
      vi: "Phần mềm bán hàng offline-first và vận hành điểm bán lẻ.",
    },
    termsPath: "/products/bman/terms",
    privacyPath: "/products/bman/privacy",
  },
  {
    id: "solotype",
    name: "SoloType",
    category: "product",
    description: {
      en: "Touch-typing practice and programming syntax training application.",
      vi: "Ứng dụng luyện gõ phím và chế độ cú pháp lập trình.",
    },
    termsPath: "/products/solotype/terms",
    privacyPath: "/products/solotype/privacy",
  },
  {
    id: "gitvn",
    name: "GitVN",
    category: "product",
    description: {
      en: "Kanban delivery boards and engineering wiki documentation.",
      vi: "Bảng Kanban và tài liệu Wiki kỹ thuật cho nhóm phát triển.",
    },
    termsPath: "/products/gitvn/terms",
    privacyPath: "/products/gitvn/privacy",
  },
  {
    id: "bonsai-reader",
    name: "Bonsai Reader",
    category: "product",
    description: {
      en: "Distraction-free digital reading and e-book typography application.",
      vi: "Ứng dụng đọc sách số và tùy chỉnh kiểu chữ tập trung.",
    },
    termsPath: "/products/bonsai-reader/terms",
    privacyPath: "/products/bonsai-reader/privacy",
  },
  {
    id: "anivfx",
    name: "AniVFX",
    category: "product",
    description: {
      en: "Visual effects and motion tooling in the VNTEZ product ecosystem.",
      vi: "Công cụ hiệu ứng hình ảnh và chuyển động trong hệ sinh thái VNTEZ.",
    },
    termsPath: "/products/anivfx/terms",
    privacyPath: "/products/anivfx/privacy",
  },
] as const;

export function resolveProductLegalUrl(
  productId: string,
  docType: "terms" | "privacy",
  locale: "en" | "vi" = "en",
  baseUrl = ""
): string {
  const product = TRUST_PRODUCT_REGISTRY.find((p) => p.id === productId);
  const path = product
    ? docType === "terms"
      ? product.termsPath
      : product.privacyPath
    : docType === "terms"
      ? "/policies/terms"
      : "/policies/privacy";

  return `${baseUrl}/${locale}${path}`;
}
