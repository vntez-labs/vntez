import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderLegalDoc } from "@/lib/render-legal-doc";
import { source } from "@/lib/source";
import { createTrustPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; product: string; doc: string }> }): Promise<Metadata> {
  const { lang, product, doc } = await params;
  const page = source.getPage(["products", product], lang);
  if (!page) notFound();
  const path = `/products/${encodeURIComponent(product)}/${encodeURIComponent(doc)}`;
  return createTrustPageMetadata({ lang, path, title: page.data.title, description: page.data.description ?? "" });
}

export default async function ProductPolicyPage({
  params,
}: {
  params: Promise<{ lang: string; product: string; doc: string }>;
}) {
  const { lang, product } = await params;
  return renderLegalDoc(lang, ["products", product]);
}
