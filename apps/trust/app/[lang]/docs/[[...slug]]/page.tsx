import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentMetaBar } from "@/components/DocumentMetaBar";
import { source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const locale = lang === "vi" ? "vi" : "en";
  const isFallbackTranslation =
    locale === "vi" && !page.path.endsWith(".vi.mdx") && !page.path.endsWith(".vi.md");

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocumentMetaBar
        locale={locale}
        version={page.data.version}
        status={page.data.status}
        effectiveDate={page.data.effectiveDate}
        lastUpdated={page.data.lastUpdated}
        applicableProducts={page.data.applicableProducts}
        previousVersion={page.data.previousVersion}
        isFallbackTranslation={isFallbackTranslation}
      />
      <DocsBody>
        <MDX components={getMDXComponents()} />
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
