import type { Metadata } from "next"
import { getServerWebCopy } from "@/i18n/copy-server"
import Image from "next/image"
import { IconArrowRight as ArrowRight, IconCircleCheck as CheckCircle2, IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { Link } from "@/i18n/navigation"
import { createWebPageMetadata } from "@/lib/seo"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: "Divisions.solutions" })
  return createWebPageMetadata({ locale, path: "/solutions", title: `${t("eyebrow")} — ${t("title")}`, description: t("subtitle") })
}

export default async function SolutionsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  const posBenefits = [
    "Keep ringing up sales and printing receipts even when store internet drops.",
    "Fast counter checkout designed for everyday staff without complex training.",
    "Automatic synchronization once connectivity is restored.",
    "Unified sign-in and receipt archiving backed by VNTEZ Cloud.",
  ]

  const ecosystemStages = [
    { step: "01", name: "Retail Checkout (BMAN POS)", status: "Available", available: true, desc: "In-store sales, receipts and local order persistence even offline." },
    { step: "02", name: "Inventory & Warehouse (WMS)", status: "Planned", available: false, desc: "Multi-branch stock levels reconciled directly with store checkouts." },
    { step: "03", name: "Logistics & Automation", status: "Planned", available: false, desc: "Coordinated dispatch and internal workflows across branches." },
  ]

  return (
    <main>
      {/* 1. Solutions Hero */}
      <section className="vntez-container pt-14 pb-16 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <p className="text-xs font-medium text-primary">VNTEZ Solutions</p>
            <h1 className="font-display text-[clamp(2.25rem,4.8vw,4rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-foreground">
              {copy("Reliable software for everyday store operations.")}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-lg">
              {copy("Built for business owners and counter teams who need checkout and operations to keep running—regardless of internet stability.")}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-primary hover:bg-primary/90 px-6 py-3 text-sm font-medium text-primary-foreground transition-colors"
              >
                <span>{copy("Request a Demo")}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/case-studies"
                className="inline-flex items-center gap-2 rounded-full bg-card hover:bg-muted px-6 py-3 text-sm font-medium text-foreground transition-colors"
              >
                <span>{copy("View Case Study")}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929]">
            <Image
              src="/images/bman-pos.webp"
              alt="BMAN POS"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* 2. Flagship Solution: BMAN POS */}
      <section className="vntez-container pb-20 sm:pb-24">
        <div className="rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] p-8 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-medium text-primary">BMAN POS</span>
              <span className="text-muted-foreground">·</span>
              <span className="font-medium text-emerald-600 dark:text-emerald-400">
                {copy("Available")}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-foreground">
              {copy("Keep selling. Even offline.")}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {copy("When store Wi-Fi drops during peak hours, BMAN POS keeps your counter moving without losing a single order.")}
            </p>

            <details className="rounded-2xl bg-background/70 px-5 py-4 text-sm">
              <summary className="font-medium text-foreground cursor-pointer select-none">
                {copy("Technical implementation details")}
              </summary>
              <p className="pt-2.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {copy("Under the hood, BMAN POS persists orders locally in embedded SQLite at the terminal and processes an asynchronous sync queue to the central backend once connectivity returns, authenticated via VNTEZ IAM.")}
              </p>
            </details>
          </div>

          <div className="lg:col-span-6 min-w-0 space-y-4">
            <h3 className="font-display text-base font-semibold text-foreground">
              {copy("Key operational capabilities")}
            </h3>
            <ul className="space-y-3.5">
              {posBenefits.map((b) => (
                <li key={copy(b)} className="flex items-start gap-3 text-sm text-foreground">
                  <CheckCircle2
                    className="h-4 w-4 text-primary shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{copy(b)}</span>
                </li>
              ))}
            </ul>
            <div className="pt-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline underline-offset-4"
              >
                <span>{copy("Contact us for BMAN POS")}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Connected Business Ecosystem Workflow */}
      <section className="vntez-container pb-28 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">
            {copy("From the counter to warehouse and logistics.")}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground">
            {copy("BMAN POS is available today; warehouse and logistics modules are planned expansions.")}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ecosystemStages.map((stage) => (
            <div
              key={stage.step}
              className={`rounded-3xl p-7 space-y-4 ${
                stage.available ? "bg-card" : "bg-card/55"
              }`}
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-muted-foreground">{stage.step}</span>
                <span
                  className={
                    stage.available
                      ? "font-medium text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                  }
                >
                  {copy(stage.status)}
                </span>
              </div>
              <h3 className="font-display text-lg font-semibold text-foreground">
                {copy(stage.name)}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {copy(stage.desc)}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
