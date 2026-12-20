import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { renderLegalDoc } from "@/lib/render-legal-doc";
import { source } from "@/lib/source";
import { createTrustPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const page = source.getPage(["transparency", "changelog"], lang);
  if (!page) notFound();
  return createTrustPageMetadata({ lang, path: "/changelog", title: page.data.title, description: page.data.description ?? "" });
}

export default async function ChangelogPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return renderLegalDoc(lang, ["transparency", "changelog"]);
}
