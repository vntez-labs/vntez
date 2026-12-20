import { LOCALES, type Locale } from "@workspace/langs";

export type ProductCategory = "cloud" | "product";
export type ProductStatus = "available" | "beta" | "in_development" | "planned";

export interface ProductRegistryItem {
  id: string;
  name: string;
  category: ProductCategory;
  status: ProductStatus;
  icon: "shield" | "hard-drive" | "activity" | "store" | "keyboard" | "book-open" | "git-branch";
  docsPath: string;
  supportedLocales: readonly Locale[];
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
    docsPath: "/docs/cloud/vntez-iam",
    supportedLocales: LOCALES,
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
    docsPath: "/docs/cloud/edge-storage",
    supportedLocales: LOCALES,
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
    docsPath: "/docs/cloud/vntez-analytics",
    supportedLocales: LOCALES,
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
    docsPath: "/docs/cloud/workers-hub",
    supportedLocales: LOCALES,
  },
  {
    id: "bman-pos",
    name: "BMAN POS",
    category: "product",
    status: "in_development",
    icon: "store",
    docsPath: "/docs/products/bman-pos",
    supportedLocales: LOCALES,
    externalUrl: "https://vntez.vercel.app/solutions",
  },
  {
    id: "solotype",
    name: "SoloType",
    category: "product",
    status: "available",
    icon: "keyboard",
    docsPath: "/docs/products/solotype",
    supportedLocales: LOCALES,
  },
  {
    id: "bonsai-reader",
    name: "Bonsai Reader",
    category: "product",
    status: "available",
    icon: "book-open",
    docsPath: "/docs/products/bonsai-reader",
    supportedLocales: LOCALES,
  },
  {
    id: "gitvn",
    name: "GitVN",
    category: "product",
    status: "available",
    icon: "git-branch",
    docsPath: "/docs/products/gitvn",
    supportedLocales: LOCALES,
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
