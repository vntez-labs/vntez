import { renderLegalDoc } from "@/lib/render-legal-doc";

export default async function SlaPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return renderLegalDoc(lang, ["commitments", "sla"]);
}
