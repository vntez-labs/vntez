import Link from "next/link";
import type { Metadata } from "next";
import { getDocsMessages } from "@workspace/langs/docs";
import { getLocale, withLocale } from "@/lib/i18n";
import { createDocsPageMetadata } from "@/lib/seo";

const paths = [
  "/docs/guides",
  "/docs/cloud/vntez-iam/quickstart",
  "/docs/cloud/vntez-iam/remote-config-sdk",
  "/docs/cloud/edge-storage/sdk",
  "/docs/cloud/vntez-analytics/sdk-ingestion",
  "/docs/guides/architecture",
  "/docs/guides/web-authentication",
];

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).lang);
  const { guidesPage } = (await getDocsMessages(locale)).home;
  return createDocsPageMetadata({ title: guidesPage.title, description: guidesPage.description, lang: locale, path: `/${locale}/guides` });
}

export default async function GuidesHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = getLocale((await params).lang);
  const { guidesPage } = (await getDocsMessages(locale)).home;
  return <main className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14"><div className="mx-auto max-w-5xl">
    <p className="font-mono text-xs text-fd-primary mb-3">{guidesPage.eyebrow}</p><h1 className="text-3xl sm:text-4xl font-bold text-fd-foreground">{guidesPage.title}</h1><p className="mt-3 text-base text-fd-muted-foreground max-w-2xl leading-relaxed">{guidesPage.description}</p>
    <div className="mt-10 divide-y divide-fd-border border-t border-fd-border">{guidesPage.items.map((guide, index) => <Link key={paths[index]} href={withLocale(paths[index], locale)} className="group block py-6 hover:bg-fd-secondary/40 px-3 -mx-3 rounded-xl transition-colors"><h2 className="text-lg font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">{guide.title}</h2><p className="mt-1 text-sm text-fd-muted-foreground">{guide.description}</p></Link>)}</div>
  </div></main>;
}
