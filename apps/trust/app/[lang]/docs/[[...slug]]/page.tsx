import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTrustMessages } from "@workspace/langs/trust";
import { DocumentMetaBar } from "@/features/legal-documents/ui/DocumentMetaBar";
import { getLocale } from "@/lib/i18n";
import { source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";
import { createTrustPageMetadata } from "@/lib/seo";

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const locale = getLocale(lang);
  const messages = await getTrustMessages(locale);
  const isFallbackTranslation =
    locale !== "en" && !page.path.endsWith(`.${locale}.mdx`) && !page.path.endsWith(`.${locale}.md`);

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocumentMetaBar
        locale={locale}
        copy={messages.documentMeta}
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

  const path = slug?.length ? `/docs/${slug.map(encodeURIComponent).join("/")}` : "/docs";
  return createTrustPageMetadata({ lang, path, title: page.data.title, description: page.data.description ?? "" });
}
