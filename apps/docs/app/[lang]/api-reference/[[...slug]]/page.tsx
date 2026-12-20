import Link from "next/link";
import { Download } from "lucide-react";
import type { Metadata } from "next";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from "fumadocs-ui/page";
import { notFound } from "next/navigation";
import { APIPage } from "@/components/api-reference/ApiPage";
import { withLocale } from "@/lib/i18n";
import { getApiSource, openapi } from "@/lib/openapi";
import { createDocsPageMetadata } from "@/lib/seo";
import { getApiProducts } from "@/lib/registry/products";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { lang: rawLang, slug } = await params;
  const lang = rawLang === "vi" ? "vi" : "en";
  const apiSource = await getApiSource();
  const page = slug?.length ? apiSource.getPage(slug) : undefined;

  if (page) {
    const slugPath = slug!.map(encodeURIComponent).join("/");
    return createDocsPageMetadata({
      title: page.data.title,
      description: page.data.description ?? "",
      lang,
      path: `/${lang}/api-reference/${slugPath}`,
    });
  }

  const selectedService = slug?.length === 1 ? slug[0] : undefined;
  const service = selectedService
    ? getApiProducts().find((product) => product.openApi?.serviceId === selectedService)
    : undefined;
  if (selectedService && !service) notFound();

  const title = service
    ? `${service.name} API Reference`
    : lang === "vi"
      ? "Tài liệu API (OpenAPI)"
      : "API Reference";
  const description = service
    ? lang === "vi"
      ? `Đặc tả OpenAPI tương tác cho ${service.name}, gồm endpoint, schema và ví dụ request/response.`
      : `Interactive OpenAPI reference for ${service.name}, with endpoints, schemas, and request/response examples.`
    : lang === "vi"
      ? "Đặc tả OpenAPI tương tác với schema, mã mẫu và trình thử request trực tiếp."
      : "Interactive OpenAPI specifications with schemas, code examples, and a live request playground.";
  const routePath = slug?.length ? `/${slug.map(encodeURIComponent).join("/")}` : "";

  return createDocsPageMetadata({
    title,
    description,
    lang,
    path: `/${lang}/api-reference${routePath}`,
    type: "website",
  });
}

export default async function ApiReferencePage({
  params,
}: {
  params: Promise<{ lang: string; slug?: string[] }>;
}) {
  const { lang, slug } = await params;
  const locale = lang === "vi" ? "vi" : "en";
  const isVi = locale === "vi";
  const apiSource = await getApiSource();

  // Root /api-reference or service root (/api-reference/vntez-iam) landing view
  if (!slug || slug.length === 0 || (slug.length === 1 && !apiSource.getPage(slug))) {
    const selectedService = slug?.[0];
    const allApiProducts = getApiProducts();
    const visibleProducts = selectedService
      ? allApiProducts.filter((p) => p.openApi?.serviceId === selectedService)
      : allApiProducts;

    if (selectedService && visibleProducts.length === 0) {
      notFound();
    }

    const allPages = apiSource.getPages();

    return (
      <DocsPage full>
        <DocsTitle>
          {selectedService
            ? `${visibleProducts[0].name} API Reference`
            : isVi
              ? "Tài liệu API (OpenAPI)"
              : "API Reference"}
        </DocsTitle>
        <DocsDescription>
          {isVi
            ? "Đặc tả OpenAPI tương tác với mã mẫu và trình thử nghiệm yêu cầu trực tiếp."
            : "OpenAPI-generated endpoint reference with schema explorer, code generators, and interactive playground."}
        </DocsDescription>
        <DocsBody>
          <div className="not-prose space-y-8">
            {visibleProducts.map((prod) => {
              const serviceId = prod.openApi!.serviceId;
              const servicePages = allPages.filter(
                (p) => p.data.getSchema().id === serviceId
              );

              return (
                <div
                  key={prod.id}
                  className="rounded-2xl bg-fd-secondary/40 p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-xl font-bold text-fd-foreground">
                          {prod.name}
                        </h2>
                        <span className="font-mono text-xs text-fd-primary">
                          OpenAPI {prod.openApi!.openApiVersion}
                        </span>
                        <span className="font-mono text-xs text-fd-muted-foreground">
                          v{prod.openApi!.apiVersion}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-fd-muted-foreground">
                        {prod.description[locale]}
                      </p>
                    </div>
                    <a
                      href={prod.openApi!.publicSpecUrl}
                      download
                      className="inline-flex items-center gap-1.5 rounded-lg bg-fd-primary px-3.5 py-2 text-xs font-medium text-fd-primary-foreground hover:opacity-90 shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download openapi.json</span>
                    </a>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {servicePages.map((opPage) => (
                      <Link
                        key={opPage.url}
                        href={withLocale(opPage.url, locale)}
                        className="rounded-xl bg-fd-background/80 hover:bg-fd-background px-3.5 py-2.5 text-sm text-fd-foreground hover:text-fd-primary transition-colors flex items-center justify-between gap-2"
                      >
                        <span className="truncate font-medium">
                          {opPage.data.title}
                        </span>
                        <span className="text-xs text-fd-muted-foreground shrink-0">
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </DocsBody>
      </DocsPage>
    );
  }

  const page = apiSource.getPage(slug);
  if (!page) notFound();

  const schema = page.data.getSchema();
  const apiProps = page.data.getOpenAPIPageProps();
  const preloaded = await openapi.preloadOpenAPIPage(page);

  return (
    <DocsPage toc={page.data.toc} full>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription>{page.data.description}</DocsDescription>
      <DocsBody>
        <APIPage
          {...apiProps}
          preloaded={{
            ...preloaded.preloaded,
            docs: {
              ...preloaded.preloaded.docs,
              [schema.id]: schema.bundled,
              [apiProps.document]: schema.bundled,
            },
          }}
        />
      </DocsBody>
    </DocsPage>
  );
}
