import Link from "next/link";
import type { Metadata } from "next";
import { withLocale } from "@/lib/i18n";
import { createDocsPageMetadata } from "@/lib/seo";
import { getProductsByCategory } from "@/lib/registry/products";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = rawLang === "vi" ? "vi" : "en";
  const title = lang === "vi" ? "Tài liệu sản phẩm VNTEZ" : "VNTEZ Product Documentation";
  const description =
    lang === "vi"
      ? "Hướng dẫn sử dụng, quy trình làm việc và thiết lập cho các ứng dụng VNTEZ."
      : "User guides, workflows, and setup documentation for VNTEZ applications.";

  return createDocsPageMetadata({ title, description, lang, path: `/${lang}/products` });
}

export default async function ProductsHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang === "vi" ? "vi" : "en";
  const isVi = locale === "vi";
  const products = getProductsByCategory("product");

  return (
    <main className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14">
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-xs text-fd-primary mb-3">VNTEZ Products</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-fd-foreground">
          {isVi ? "Tài liệu Sản phẩm" : "Product documentation"}
        </h1>
        <p className="mt-3 text-base text-fd-muted-foreground max-w-2xl leading-relaxed">
          {isVi
            ? "Hướng dẫn sử dụng, quy trình làm việc và thiết lập cho từng ứng dụng trong hệ sinh thái VNTEZ."
            : "User manuals, workflows, and setup guides for independent VNTEZ applications."}
        </p>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-6">
          {products.map((prod) => (
            <Link
              key={prod.id}
              href={withLocale(prod.docsPath, locale)}
              className="group rounded-2xl bg-fd-secondary/45 hover:bg-fd-secondary/80 p-6 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <h2 className="text-lg font-bold text-fd-foreground group-hover:text-fd-primary transition-colors">
                  {prod.name}
                </h2>
                <p className="mt-2 text-sm text-fd-muted-foreground leading-relaxed">
                  {prod.description[locale]}
                </p>
              </div>
              <span className="text-xs font-medium text-fd-primary">
                {isVi ? "Xem tài liệu →" : "Open documentation →"}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
