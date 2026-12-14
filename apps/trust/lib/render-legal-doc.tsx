import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/page";
import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { notFound } from "next/navigation";
import { DocumentMetaBar } from "@/components/DocumentMetaBar";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";
import { getMDXComponents } from "@/mdx-components";

export async function renderLegalDoc(lang: string, slug: string[]) {
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const locale = lang === "vi" ? "vi" : "en";
  const isFallbackTranslation =
    locale === "vi" && !page.path.endsWith(".vi.mdx") && !page.path.endsWith(".vi.md");

  return (
    <DocsLayout tree={source.getPageTree(lang)} {...baseOptions(lang)}>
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
    </DocsLayout>
  );
}
