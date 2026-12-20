import Link from "next/link";
import type { Metadata } from "next";
import { getDocsMessages } from "@workspace/langs/docs";
import { getLocale, withLocale } from "@/lib/i18n";
import { createDocsPageMetadata } from "@/lib/seo";
import { getProductsByCategory } from "@/lib/registry/products";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).lang);
  const { productsPage } = (await getDocsMessages(locale)).home;
  return createDocsPageMetadata({ title: productsPage.title, description: productsPage.description, lang: locale, path: `/${locale}/products` });
}

export default async function ProductsHubPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = getLocale((await params).lang);
  const { home } = await getDocsMessages(locale);
  const copy = home.productsPage;
  return <main className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14"><div className="mx-auto max-w-5xl">
    <p className="font-mono text-xs text-fd-primary mb-3">{copy.eyebrow}</p><h1 className="text-3xl sm:text-4xl font-bold text-fd-foreground">{copy.title}</h1><p className="mt-3 text-base text-fd-muted-foreground max-w-2xl leading-relaxed">{copy.description}</p>
    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">{getProductsByCategory("product").map((product) => <Link key={product.id} href={withLocale(product.docsPath, locale)} className="group rounded-2xl bg-fd-secondary/45 hover:bg-fd-secondary/80 p-6 transition-colors flex flex-col justify-between gap-4"><div><h2 className="text-lg font-bold text-fd-foreground group-hover:text-fd-primary transition-colors">{product.name}</h2><p className="mt-2 text-sm text-fd-muted-foreground leading-relaxed">{home.productDescriptions[product.id as keyof typeof home.productDescriptions]}</p></div><span className="text-xs font-medium text-fd-primary">{copy.open} →</span></Link>)}</div>
  </div></main>;
}
