export interface CaseStudyItem {
  slug: string
  category: "internal" | "client"
  productName: string
  status: "generally-available" | "beta" | "in-development"
  screenshot?: string
  url: string
  title: string
  problem: string
  requirements: string[]
  solution: string
  technicalApproach: string
  outcomes: string
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    slug: "bman-pos-offline-first",
    category: "internal",
    productName: "BMAN POS",
    status: "generally-available",
    screenshot: "/images/bman-pos.webp",
    url: "/solutions",
    title: "Uninterrupted Retail Checkout During Internet Outages",
    problem: "Retail counters frequently stall checkout and receipt printing when internet connectivity drops.",
    requirements: [
        "Instant local order persistence at the counter.",
        "Zero transaction loss during sudden network drops.",
        "Automatic background sync once connectivity returns.",
      ],
    solution: "Engineered BMAN POS with an Offline-First architecture backed by local SQLite and a deterministic sync queue.",
    technicalApproach: "Local counter SQLite storage, asynchronous sync queue, VNTEZ IAM session auth and Edge Storage receipt archiving.",
    outcomes: "Internal VNTEZ product in Generally Available status; commercial customer metrics are not published here.",
  },
  {
    slug: "vntez-iam-multi-app-sso",
    category: "internal",
    productName: "VNTEZ IAM",
    status: "generally-available",
    url: "https://vntez-iam.vercel.app",
    title: "Single Identity with Isolated Per-Application Permissions",
    problem: "Managing separate user tables across independent apps increases maintenance overhead and permission leakage risks.",
    requirements: [
        "Standard OAuth 2.0 PKCE + OpenID Connect single sign-on.",
        "Strict app-scoped token audience and role isolation.",
        "Local JWT verification by resource servers via public JWKS.",
      ],
    solution: "Built VNTEZ IAM as a central identity gateway issuing RS256 JWT access tokens scoped to each client audience.",
    technicalApproach: "OAuth 2.0 PKCE (S256), RS256 JWKS (/.well-known/jwks.json) and app-scoped RBAC.",
    outcomes: "Currently operating as the shared identity layer across VNTEZ ecosystem applications.",
  },
]
