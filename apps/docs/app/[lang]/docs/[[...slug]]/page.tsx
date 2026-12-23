import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDocsMessages } from "@workspace/langs/docs";
import { SourceLanguageNotice } from "@/components/SourceLanguageNotice";
import { getLocale } from "@/lib/i18n";
import { source } from "@/lib/source";
import { createDocsPageMetadata } from "@/lib/seo";
import { getMDXComponents } from "@/mdx-components";

export default async function Page({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang: rawLang, slug } = await params;
  const lang = getLocale(rawLang);
  const page = source.getPage(slug, lang);
  if (!page) notFound();

  const { body: MDX, toc } = await page.data.load();
  const messages = await getDocsMessages(lang);
  const isFallbackTranslation = lang !== "en" && !page.path.endsWith(`.${lang}.mdx`) && !page.path.endsWith(`.${lang}.md`);

  return (
    <DocsPage toc={toc}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      {isFallbackTranslation && <SourceLanguageNotice locale={lang} copy={messages.home} />}
      <DocsBody>
        <MDX components={getMDXComponents(undefined, messages.ui)} />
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

  const slugPath = slug?.length ? `/${slug.map(encodeURIComponent).join("/")}` : "";
  return createDocsPageMetadata({
    title: page.data.title,
    description: page.data.description ?? "",
    lang,
    path: `/${lang}/docs${slugPath}`,
  });
}
