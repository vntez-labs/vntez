import { renderLegalDoc } from "@/lib/render-legal-doc";

export default async function SecurityPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return renderLegalDoc(lang, ["security", "practices"]);
}
