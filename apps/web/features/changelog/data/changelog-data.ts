export interface ChangelogEntry {
  id: string
  date: string
  product: string
  version: string
  features: string[]
  improvements: string[]
  fixes: string[]
  breaking: string[]
}

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  {
    id: "web-2026-12",
    date: "2026-12-14",
    product: "VNTEZ Web",
    version: "2.0.0",
    features: [
        "Full Vietnamese (/vi) and English (/en) localization powered by next-intl.",
        "Added operational transparency pages: System Status, Changelog, Case Studies and Trust Center.",
        "Added structured project inquiry flow on /services alongside verified Zalo, Facebook, Phone and Email channels.",
      ],
    improvements: [
        "Standardized 1440px editorial grid, Manrope / Inter / JetBrains Mono typography and clean borderless surfaces.",
      ],
    fixes: [
        "Fixed header navigation overflow at 768px tablet viewport.",
      ],
    breaking: [],
  },
  {
    id: "iam-2026-10",
    date: "2026-10-15",
    product: "VNTEZ IAM",
    version: "1.4.0",
    features: [
        "OAuth 2.0 PKCE (RFC 7636) authentication flow and RS256 JWT signing with public JWKS.",
        "App-scoped RBAC authorization isolating permissions per registered application.",
      ],
    improvements: [
        "Streamlined Social Login experience and developer integration documentation.",
      ],
    fixes: [],
    breaking: [],
  },
]
