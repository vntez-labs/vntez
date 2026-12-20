import Link from "next/link";
import { IconArrowRight as ArrowRight, IconMail as Mail, IconPhone as Phone } from "@workspace/ui/icons"
import { getTrustMessages } from "@workspace/langs/trust";
import { HomeSearchButton } from "@/features/search/ui/HomeSearchButton";
import { TrustHeroVisual } from "@/features/home/ui/TrustHeroVisual";
import { getLocale, withLocale } from "@/lib/i18n";
import { TRUST_PRODUCT_REGISTRY } from "@/lib/registry/legal-products";
import { getTrustHomeContent } from "@/lib/home-content";

export default async function TrustCenterHome({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = getLocale(lang);
  const messages = await getTrustMessages(locale);
  const copy = messages.home;
  const { platformPolicies, securityLinks, commitmentLinks } = getTrustHomeContent(locale, messages.policies);

  return (
    <main className="w-full pb-24">
      {/* Intentional deep-navy editorial Trust Center hero */}
      <section className="w-full bg-[#0D1117] text-[#F4F4F5] border-b border-white/10">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-16 lg:min-h-[460px] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-[clamp(2.5rem,4.5vw,4rem)] font-bold tracking-tight text-white leading-[1.06]">
              {copy.heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
              {copy.heroDescription}
            </p>
            <div className="pt-2">
              <HomeSearchButton
                variant="dark-hero"
                label={copy.search}
              />
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <TrustHeroVisual copy={messages.heroVisual} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12">
        {/* 1. Platform Policies — Two-column editorial layout */}
        <section className="py-14 border-b border-fd-border">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-fd-foreground">
              {copy.platformTitle}
            </h2>
            <p className="mt-1.5 text-sm text-fd-secondary-foreground">
              {copy.platformDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2">
            {platformPolicies.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start justify-between gap-4 py-4 px-4 -mx-4 rounded-xl hover:bg-fd-secondary transition-colors"
              >
                <div>
                  <div className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                    {item.title}
                  </div>
                  <p className="mt-1 text-sm text-fd-secondary-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0 mt-1 transition-colors" />
              </Link>
            ))}
          </div>
        </section>

        {/* 2. Policies by Product — Compact tiles from TRUST_PRODUCT_REGISTRY */}
        <section className="py-14 border-b border-fd-border">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-fd-foreground">
              {copy.productsTitle}
            </h2>
            <p className="mt-1.5 text-sm text-fd-secondary-foreground">
              {copy.productsDescription}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRUST_PRODUCT_REGISTRY.map((prod) => (
              <div
                key={prod.id}
                className="rounded-xl bg-fd-secondary p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold text-fd-foreground">{prod.name}</h3>
                  <p className="mt-1.5 text-sm text-fd-secondary-foreground leading-relaxed">
                    {messages.products[prod.id as keyof typeof messages.products]}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[13px] font-medium pt-1">
                  <Link
                    href={withLocale(prod.termsPath, locale)}
                    className="text-fd-primary hover:underline"
                  >
                    {copy.terms}
                  </Link>
                  <Link
                    href={withLocale(prod.privacyPath, locale)}
                    className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors"
                  >
                    {copy.privacy}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3 & 4. Security & Privacy + Service Commitments */}
        <section className="py-14 border-b border-fd-border grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold text-fd-foreground mb-6">
              {copy.securityTitle}
            </h2>
            <div className="space-y-1">
              {securityLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 py-3 px-3 -mx-3 rounded-xl hover:bg-fd-secondary transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                      {item.title}
                    </div>
                    <div className="text-sm text-fd-secondary-foreground">{item.desc}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-fd-foreground mb-6">
              {copy.commitmentsTitle}
            </h2>
            <div className="space-y-1">
              {commitmentLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 py-3 px-3 -mx-3 rounded-xl hover:bg-fd-secondary transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                      {item.title}
                    </div>
                    <div className="text-sm text-fd-secondary-foreground">{item.desc}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 5 & 6. Recent Policy Updates + Legal & Privacy Contact */}
        <section className="py-14 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-xl font-bold text-fd-foreground mb-3">
              {copy.updatesTitle}
            </h2>
            <p className="text-sm text-fd-secondary-foreground leading-relaxed mb-4">
              {copy.updates}
            </p>
            <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
              <Link
                href={withLocale("/changelog", locale)}
                className="text-fd-primary hover:underline"
              >
                {copy.changelog}
              </Link>
              <Link
                href={withLocale("/docs/transparency/historical-versions", locale)}
                className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors"
              >
                {copy.history}
              </Link>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-fd-foreground mb-3">
              {copy.contactTitle}
            </h2>
            <p className="text-sm text-fd-secondary-foreground leading-relaxed mb-4">
              {copy.contactDescription}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-sm text-fd-foreground">
              <a
                href="mailto:hnamhocit@gmail.com"
                className="inline-flex items-center gap-2 hover:text-fd-primary transition-colors"
              >
                <Mail className="h-4 w-4 text-fd-primary" />
                <span>hnamhocit@gmail.com</span>
              </a>
              <span className="inline-flex items-center gap-2 text-fd-secondary-foreground">
                <Phone className="h-4 w-4 text-fd-primary" />
                <span>0335574737 (Zalo / Phone)</span>
              </span>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-xs text-fd-muted-foreground">
              <a
                href="https://vntez.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-fd-foreground transition-colors"
              >
                VNTEZ Portal
              </a>
              <a
                href="https://vntez-docs.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-fd-foreground transition-colors"
              >
                VNTEZ Docs
              </a>
              <a
                href="https://vntez-console.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-fd-foreground transition-colors"
              >
                VNTEZ Console
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
