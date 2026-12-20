export type ProductCategory = "all" | "consumer" | "business" | "cloud"

export interface CatalogProduct {
  id: string
  name: string
  category: Exclude<ProductCategory, "all">
  platform: string
  status: "generally-available" | "beta" | "in-development" | "planned"
  description: string
  href: string
  external?: boolean
  accentColor: string
}

export const CATALOG_ITEMS: CatalogProduct[] = [
  {
    id: "solotype", name: "SoloType", category: "consumer", platform: "Web",
    status: "generally-available",
    description: "Focused typing practice supporting Vietnamese diacritics and programming syntax.",
    href: "/docs/solotype", accentColor: "#38BDF8",
  },
  {
    id: "pomoduo", name: "Pomoduo", category: "consumer", platform: "Web",
    status: "generally-available",
    description: "Calm Pomodoro focus workspace with cross-device preference sync via VNTEZ.",
    href: "/case-studies", accentColor: "#EA580C",
  },
  {
    id: "bonsai-reader", name: "Bonsai Reader", category: "consumer", platform: "Web",
    status: "beta",
    description: "Minimalist editorial reader storing personal documents via Edge Storage.",
    href: "/docs/bonsai-reader", accentColor: "#10B981",
  },
  {
    id: "gitvn", name: "GitVN", category: "consumer", platform: "Web · CLI",
    status: "beta",
    description: "Source repository and engineering activity workspace for developers.",
    href: "/docs/gitvn", accentColor: "#6366F1",
  },
  {
    id: "bman-pos", name: "BMAN POS", category: "business", platform: "Desktop · Web",
    status: "generally-available",
    description: "Offline-first retail point-of-sale that keeps checkout running without internet.",
    href: "/solutions", accentColor: "#0071E3",
  },
  {
    id: "vntez-iam", name: "VNTEZ IAM", category: "cloud", platform: "Cloud · OIDC",
    status: "generally-available",
    description: "Centralized OAuth 2.0 PKCE, RS256 JWKS and app-scoped RBAC identity gateway.",
    href: "https://vntez-iam.vercel.app", external: true, accentColor: "#2997FF",
  },
  {
    id: "edge-storage", name: "Edge Storage", category: "cloud", platform: "S3 API",
    status: "generally-available",
    description: "AWS S3-compatible object storage for media, invoices and application assets.",
    href: "/cloud", accentColor: "#10B981",
  },
  {
    id: "workers-hub", name: "Workers Hub", category: "cloud", platform: "Telemetry",
    status: "in-development",
    description: "Runtime error inspection, endpoint latency and trace observability.",
    href: "/docs/workers-hub", accentColor: "#A78BFA",
  },
]

export function statusLabel(
  status: CatalogProduct["status"],
  copy: (key: string) => string,
): string {
  switch (status) {
    case "generally-available": return copy("Available")
    case "beta": return "Beta"
    case "in-development": return copy("In development")
    case "planned": return copy("Planned")
  }
}
