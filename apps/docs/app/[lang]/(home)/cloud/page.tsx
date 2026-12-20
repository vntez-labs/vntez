import Link from "next/link";
import type { Metadata } from "next";
import { Download } from "lucide-react";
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
  const title =
    lang === "vi" ? "Tài liệu hạ tầng Cloud VNTEZ" : "VNTEZ Cloud Infrastructure Documentation";
  const description =
    lang === "vi"
      ? "VNTEZ IAM, Edge Storage, Analytics và dịch vụ vận hành biên."
      : "VNTEZ IAM, Edge Storage, Analytics, and edge operations documentation.";

  return createDocsPageMetadata({ title, description, lang, path: `/${lang}/cloud` });
}

export default async function CloudHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang === "vi" ? "vi" : "en";
  const isVi = locale === "vi";
  const cloud = getProductsByCategory("cloud");

  return (
    <main className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14">
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-xs text-fd-primary mb-3">VNTEZ Cloud</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-fd-foreground">
          {isVi ? "Tài liệu Hạ tầng Cloud" : "Cloud infrastructure documentation"}
        </h1>
        <p className="mt-3 text-base text-fd-muted-foreground max-w-2xl leading-relaxed">
          {isVi
            ? "Định danh tập trung, lưu trữ đối tượng S3/R2 và vận hành biên cho ứng dụng của bạn."
            : "Centralized authentication, S3-compatible object storage, and edge operations."}
        </p>

        <div className="mt-10 divide-y divide-fd-border border-t border-fd-border">
          {cloud.map((item) => (
            <div
              key={item.id}
              className="py-7 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="max-w-2xl">
                <h2 className="text-xl font-bold text-fd-foreground">{item.name}</h2>
                <p className="mt-1.5 text-sm text-fd-muted-foreground leading-relaxed">
                  {item.description[locale]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs font-medium shrink-0">
                <Link
                  href={withLocale(item.docsPath, locale)}
                  className="rounded-lg bg-fd-primary px-4 py-2 text-fd-primary-foreground hover:opacity-90"
                >
                  {isVi ? "Mở tài liệu" : "Read guides"}
                </Link>
                {item.openApi && (
                  <>
                    <Link
                      href={withLocale(item.openApi.apiRefPath, locale)}
                      className="rounded-lg bg-fd-secondary px-4 py-2 text-fd-foreground hover:bg-fd-secondary/80"
                    >
                      API Reference
                    </Link>
                    <a
                      href={item.openApi.publicSpecUrl}
                      download
                      className="inline-flex items-center gap-1 text-fd-muted-foreground hover:text-fd-foreground px-2 py-2"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>openapi.json</span>
                    </a>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
