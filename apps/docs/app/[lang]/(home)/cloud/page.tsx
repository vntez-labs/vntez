import Link from "next/link";
import type { Metadata } from "next";
import { IconDownload as Download } from "@workspace/ui/icons"
import { getDocsMessages } from "@workspace/langs/docs";
import { getLocale, withLocale } from "@/lib/i18n";
import { createDocsPageMetadata } from "@/lib/seo";
import { getProductsByCategory } from "@/lib/registry/products";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).lang);
  const { cloudPage } = (await getDocsMessages(locale)).home;
  return createDocsPageMetadata({ title: cloudPage.title, description: cloudPage.description, lang: locale, path: `/${locale}/cloud` });
}

export default async function CloudHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = getLocale((await params).lang);
  const { home } = await getDocsMessages(locale);
  const copy = home.cloudPage;
  return <main className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14"><div className="mx-auto max-w-5xl">
    <p className="font-mono text-xs text-fd-primary mb-3">{copy.eyebrow}</p><h1 className="text-3xl sm:text-4xl font-bold text-fd-foreground">{copy.title}</h1><p className="mt-3 text-base text-fd-muted-foreground max-w-2xl leading-relaxed">{copy.description}</p>
    <div className="mt-10 divide-y divide-fd-border border-t border-fd-border">{getProductsByCategory("cloud").map((item) => <div key={item.id} className="py-7 flex flex-col md:flex-row md:items-center justify-between gap-4"><div className="max-w-2xl"><h2 className="text-xl font-bold text-fd-foreground">{item.name}</h2><p className="mt-1.5 text-sm text-fd-muted-foreground leading-relaxed">{home.productDescriptions[item.id as keyof typeof home.productDescriptions]}</p></div><div className="flex flex-wrap items-center gap-3 text-xs font-medium shrink-0"><Link href={withLocale(item.docsPath, locale)} className="rounded-lg bg-fd-primary px-4 py-2 text-fd-primary-foreground hover:opacity-90">{copy.open}</Link>{item.openApi && <><Link href={withLocale(item.openApi.apiRefPath, locale)} className="rounded-lg bg-fd-secondary px-4 py-2 text-fd-foreground hover:bg-fd-secondary/80">{home.apiReference}</Link><a href={item.openApi.publicSpecUrl} download className="inline-flex items-center gap-1 text-fd-muted-foreground hover:text-fd-foreground px-2 py-2"><Download className="h-3.5 w-3.5" /><span>openapi.json</span></a></>}</div></div>)}</div>
  </div></main>;
}
