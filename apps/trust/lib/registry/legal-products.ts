import { withLocale, type Locale } from "@workspace/langs";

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
  termsPath: string;
  privacyPath: string;
}

export const TRUST_PRODUCT_REGISTRY: readonly TrustProductEntry[] = [
  {
    id: "vntez-iam",
    name: "VNTEZ IAM",
    category: "cloud",
    termsPath: "/products/vntez-iam/terms",
    privacyPath: "/products/vntez-iam/privacy",
  },
  {
    id: "edge-storage",
    name: "Edge Storage",
    category: "cloud",
    termsPath: "/products/edge-storage/terms",
    privacyPath: "/products/edge-storage/privacy",
  },
  {
    id: "workers-hub",
    name: "Workers Hub",
    category: "cloud",
    termsPath: "/products/workers-hub/terms",
    privacyPath: "/products/workers-hub/privacy",
  },
  {
    id: "bman",
    name: "BMAN POS",
    category: "business",
    termsPath: "/products/bman/terms",
    privacyPath: "/products/bman/privacy",
  },
  {
    id: "solotype",
    name: "SoloType",
    category: "product",
    termsPath: "/products/solotype/terms",
    privacyPath: "/products/solotype/privacy",
  },
  {
    id: "gitvn",
    name: "GitVN",
    category: "product",
    termsPath: "/products/gitvn/terms",
    privacyPath: "/products/gitvn/privacy",
  },
  {
    id: "bonsai-reader",
    name: "Bonsai Reader",
    category: "product",
    termsPath: "/products/bonsai-reader/terms",
    privacyPath: "/products/bonsai-reader/privacy",
  },
  {
    id: "anivfx",
    name: "AniVFX",
    category: "product",
    termsPath: "/products/anivfx/terms",
    privacyPath: "/products/anivfx/privacy",
  },
] as const;

export function resolveProductLegalUrl(
  productId: string,
  docType: "terms" | "privacy",
  locale: Locale = "en",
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

  return `${baseUrl}${withLocale(path, locale)}`;
}
