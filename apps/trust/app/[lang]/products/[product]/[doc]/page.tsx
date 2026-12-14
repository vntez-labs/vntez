import { renderLegalDoc } from "@/lib/render-legal-doc";

export default async function ProductPolicyPage({
  params,
}: {
  params: Promise<{ lang: string; product: string; doc: string }>;
}) {
  const { lang, product } = await params;
  return renderLegalDoc(lang, ["products", product]);
}
