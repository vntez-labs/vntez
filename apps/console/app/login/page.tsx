import type { Metadata } from "next"
import { IconAlertTriangle as AlertTriangle, IconAppWindow as AppWindow, IconBook as BookOpen, IconDatabase as Database, IconExternalLink as ExternalLink, IconServer as HardDrive, IconShieldCheck as ShieldCheck } from "@workspace/ui/icons"
import { VntezLogo } from "@workspace/ui/components/vntez-logo"
import { ThemeToggle } from "@/components/console/appearance/theme-toggle"
import { getDocsBaseUrl, getPortalBaseUrl } from "@/lib/portal-url"
import { LoginButton } from "./login-button"

export const metadata: Metadata = {
  title: "Sign In",
  description: "Authenticate via VNTEZ IAM Single Sign-On",
}

interface LoginPageProps {
  searchParams: Promise<{
    error?: string
    redirect?: string
  }>
}

const CONTROL_PLANE_MODULES = [
  { icon: AppWindow, label: "Applications & OAuth 2.0", code: "/apps" },
  { icon: ShieldCheck, label: "Root IAM & Permissions", code: "/permissions" },
  { icon: Database, label: "Postgres & SQL Workbench", code: "/database" },
  { icon: HardDrive, label: "Cloudflare R2 Storage", code: "/storage" },
] as const

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { error } = await searchParams
  const docsUrl = getDocsBaseUrl()
  const portalUrl = getPortalBaseUrl()

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-background text-foreground lg:grid-cols-2">
      {/* Left: Restrained Control Plane Architectural Surface */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-sidebar p-10 lg:flex xl:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 45%, black 30%, transparent 100%)",
          }}
        />

        <div className="relative z-10 flex items-center gap-2.5">
          <VntezLogo size={28} />
          <span className="font-display text-sm font-semibold tracking-tight text-foreground">
            VNTEZ{" "}
            <span className="font-normal text-muted-foreground">Console</span>
          </span>
        </div>

        <div className="relative z-10 my-auto max-w-md space-y-6 py-10">
          <div className="space-y-2.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-primary">
              Infrastructure Control Plane
            </p>
            <h2 className="font-display text-2xl leading-tight font-semibold tracking-tight text-foreground">
              Centralized operations for the VNTEZ ecosystem.
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Manage registered applications, OAuth 2.0 PKCE credentials, IAM
              role matrices, Postgres tables, and R2 object storage from one
              authenticated workspace.
            </p>
          </div>

          <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-background/90 backdrop-blur-xs">
            {CONTROL_PLANE_MODULES.map(({ icon: Icon, label, code }) => (
              <div
                key={code}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <span className="flex items-center gap-2.5 text-xs font-medium text-foreground">
                  <Icon className="size-4 text-muted-foreground" />
                  <span>{label}</span>
                </span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {code}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-muted-foreground">
          <span>VNTEZ Developer Platform</span>
          <span className="font-mono">OAuth 2.0 · PKCE</span>
        </div>
      </aside>

      {/* Right: Focused Administrator Authentication */}
      <div className="flex min-h-screen flex-col justify-between bg-background px-6 py-5 sm:px-10 lg:px-14">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 lg:invisible">
            <VntezLogo size={26} />
            <span className="font-display text-sm font-semibold tracking-tight text-foreground">
              VNTEZ{" "}
              <span className="font-normal text-muted-foreground">Console</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={docsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <BookOpen className="size-3.5 text-primary" />
              <span>Docs</span>
            </a>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto my-auto w-full max-w-[360px] space-y-6 py-10">
          <div className="space-y-2">
            <span className="console-status" data-tone="info">
              Administrator SSO
            </span>
            <h1 className="pt-1">Sign in to Console</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Access is restricted to root VNTEZ IAM administrators. Continue
              with your organization identity to open the control plane.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/25 bg-destructive/10 p-3.5 text-xs text-destructive"
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                <div className="min-w-0 space-y-0.5">
                  <p className="font-semibold">Sign-in failed</p>
                  <p className="break-words opacity-90">{error}</p>
                </div>
              </div>
            </div>
          )}

          <LoginButton />

          <div className="flex items-center justify-between border-t border-border pt-5 text-xs text-muted-foreground">
            <span>Looking for public resources?</span>
            <a
              href={portalUrl}
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              <span>VNTEZ Portal</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </main>

        <footer className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">VNTEZ Ecosystem &copy; 2026</span>
          <span className="hidden sm:inline">Protected by VNTEZ IAM</span>
        </footer>
      </div>
    </div>
  )
}
