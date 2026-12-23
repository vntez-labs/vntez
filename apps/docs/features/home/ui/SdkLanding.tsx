import Link from "next/link";
import { IconArrowRight as ArrowRight } from "@workspace/ui/icons";
import type { DocsMessages } from "@workspace/langs/docs";
import { withLocale, type Locale } from "@/lib/i18n";

type SdkCopy = DocsMessages["home"]["sdkPage"];

const paths = [
  "/docs/cloud/vntez-iam/sdk",
  "/docs/cloud/vntez-iam/quickstart",
  "/docs/cloud/vntez-iam/remote-config-sdk",
  "/docs/cloud/edge-storage/sdk",
  "/docs/cloud/vntez-analytics/sdk-ingestion",
] as const;

export function SdkLanding({ locale, copy }: { locale: Locale; copy: SdkCopy }) {
  return (
    <main className="w-full px-6 py-14 sm:px-10 sm:py-16 lg:px-12">
      <div className="mx-auto max-w-5xl">
        <p className="mb-3 text-sm font-medium text-fd-primary">{copy.eyebrow}</p>
        <h1 className="text-3xl font-bold text-fd-foreground sm:text-4xl">{copy.title}</h1>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-fd-muted-foreground">{copy.description}</p>

        <div className="mt-8 flex flex-col gap-2 border-y border-fd-border py-4 sm:flex-row sm:items-center sm:gap-6">
          <span className="shrink-0 text-sm font-medium text-fd-secondary-foreground">{copy.installLabel}</span>
          <code className="w-fit rounded-md bg-fd-secondary px-3 py-2 font-mono text-sm text-fd-foreground">{copy.installCommand}</code>
        </div>

        <section className="mt-12" aria-labelledby="sdk-guides-heading">
          <h2 id="sdk-guides-heading" className="text-2xl font-bold text-fd-foreground">{copy.modulesHeading}</h2>
          <div className="mt-5 divide-y divide-fd-border border-y border-fd-border">
            {copy.items.map((item, index) => (
              <Link
                key={item.title}
                href={withLocale(paths[index] ?? paths[0], locale)}
                className="group flex items-center justify-between gap-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fd-primary"
              >
                <div>
                  <h3 className="font-semibold text-fd-foreground group-hover:text-fd-primary">{item.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-fd-muted-foreground">{item.description}</p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-fd-primary transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </section>

        <p className="mt-8 text-sm leading-relaxed text-fd-secondary-foreground">
          {copy.newToVntez} <Link href={withLocale("/docs/guides", locale)} className="font-medium text-fd-primary underline-offset-4 hover:underline">{copy.overviewLink}</Link>
        </p>
      </div>
    </main>
  );
}
