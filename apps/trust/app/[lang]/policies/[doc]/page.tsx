import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderLegalDoc } from "@/lib/render-legal-doc";
import { source } from "@/lib/source";
import { createTrustPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; doc: string }> }): Promise<Metadata> {
  const { lang, doc } = await params;
  const page = source.getPage(["platform", doc], lang);
  if (!page) notFound();
  return createTrustPageMetadata({ lang, path: `/policies/${encodeURIComponent(doc)}`, title: page.data.title, description: page.data.description ?? "" });
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ lang: string; doc: string }>;
}) {
  const { lang, doc } = await params;
  return renderLegalDoc(lang, ["platform", doc]);
}
