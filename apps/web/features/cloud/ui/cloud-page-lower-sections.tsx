import NextLink from "next/link"
import { useWebCopy } from "@/i18n/copy-client"
import { IconCheck as Check, IconChevronRight as ChevronRight, IconCopy as Copy, IconTerminal as Terminal } from "@workspace/ui/icons"
import { Link } from "@/i18n/navigation"

export const JWKS_SNIPPET = `import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL("https://iam.vntez.com/.well-known/jwks.json")
);

export async function verifyVntezToken(token: string) {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: "https://iam.vntez.com",
    audience: "app_your_client_id",
  });
  return payload;
}`

export function CloudDeveloperExperience({
  copied,
  onCopy,
}: {
  copied: boolean
  onCopy: () => void
}) {
  const { copy } = useWebCopy()
  return (
    <section className="vntez-container pb-20 sm:pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 min-w-0 space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-primary">
            <Terminal className="h-4 w-4" aria-hidden="true" />
            <span>{copy("Developer Experience")}</span>
          </div>
          <h2 className="font-display text-3xl font-semibold tracking-[-0.025em] text-foreground">
            {copy("Verify identity locally via public JWKS.")}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {copy("Resource servers validate RS256 access tokens directly against VNTEZ IAM's JWKS endpoint without extra round-trips on every request.")}
          </p>
          <div className="space-y-2 text-sm text-muted-foreground pt-2">
            <div><span className="font-mono text-xs text-primary mr-2">01</span>{copy("Register client in VNTEZ Console")}</div>
            <div><span className="font-mono text-xs text-primary mr-2">02</span>{copy("Redirect users via OAuth 2.0 PKCE")}</div>
            <div><span className="font-mono text-xs text-primary mr-2">03</span>{copy("Verify JWT audience and roles in API")}</div>
          </div>
        </div>

        <div className="lg:col-span-7 min-w-0 rounded-3xl bg-[#0B101B] text-[#F5F5F7] p-6 sm:p-8 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between text-xs font-mono text-[#86868B]">
            <span>verify-token.ts</span>
            <button type="button" onClick={onCopy} className="inline-flex items-center gap-1.5 text-[#A1A1A6] hover:text-white cursor-pointer">
              {copied ? (
                <><Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /><span>{copy("Copied")}</span></>
              ) : (
                <><Copy className="h-3.5 w-3.5" aria-hidden="true" /><span>{copy("Copy")}</span></>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-[#E2E8F0]">
            <code>{JWKS_SNIPPET}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}

export function CloudInfrastructureRoadmap() {
  const { copy } = useWebCopy()
  return (
    <section className="vntez-container pb-24 space-y-8">
      <div className="space-y-2 max-w-2xl">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
          {copy("Planned Infrastructure")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {copy("Capabilities currently in planning or early development — not yet available for production workloads.")}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card p-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-foreground">{copy("Managed Databases")}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {copy("Managed relational storage and automated backup workflows.")}
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">{copy("In development")}</span>
        </div>

        <div className="rounded-2xl bg-card p-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-foreground">{copy("Serverless Compute")}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {copy("Lightweight worker execution connected directly to IAM and Storage.")}
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">{copy("Planned")}</span>
        </div>
      </div>

      <div className="pt-4 flex flex-wrap items-center gap-4">
        <NextLink href="/docs" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <span>{copy("Start with Docs")}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </NextLink>
        <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors">
          <span>{copy("Talk to Engineering")}</span>
        </Link>
      </div>
    </section>
  )
}
