import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderLegalDoc } from "@/lib/render-legal-doc";
import { source } from "@/lib/source";
import { createTrustPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const page = source.getPage(["security", "practices"], lang);
  if (!page) notFound();
  return createTrustPageMetadata({ lang, path: "/security", title: page.data.title, description: page.data.description ?? "" });
}

export default async function SecurityPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return renderLegalDoc(lang, ["security", "practices"]);
}
