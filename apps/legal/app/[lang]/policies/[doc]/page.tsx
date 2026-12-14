import { renderLegalDoc } from "@/lib/render-legal-doc";

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ lang: string; doc: string }>;
}) {
  const { lang, doc } = await params;
  return renderLegalDoc(lang, ["platform", doc]);
}
