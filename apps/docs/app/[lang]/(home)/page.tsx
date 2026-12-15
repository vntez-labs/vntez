import Link from "next/link";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Download,
  GitBranch,
  HardDrive,
  Keyboard,
  Shield,
  Store,
} from "lucide-react";
import { QuickstartShowcase } from "@/components/home/QuickstartShowcase";
import { DocsHomeHero } from "@/components/home/DocsHomeHero";
import { DocsHomeFooter } from "@/components/home/DocsHomeFooter";
import { getHomeTasks } from "@/components/home/home-tasks";
import { withLocale } from "@/lib/i18n";
import {
  getProductsByCategory,
  type ProductRegistryItem,
} from "@/lib/registry/products";

function ProductIcon({
  icon,
  className,
}: {
  icon: ProductRegistryItem["icon"];
  className?: string;
}) {
  switch (icon) {
    case "shield":
      return <Shield className={className} />;
    case "hard-drive":
      return <HardDrive className={className} />;
    case "activity":
      return <Activity className={className} />;
    case "store":
      return <Store className={className} />;
    case "keyboard":
      return <Keyboard className={className} />;
    case "book-open":
      return <BookOpen className={className} />;
    case "git-branch":
      return <GitBranch className={className} />;
  }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang === "vi" ? "vi" : "en";
  const isVi = locale === "vi";

  const cloudProducts = getProductsByCategory("cloud");
  const appProducts = getProductsByCategory("product");

  const statusLabel: Record<ProductRegistryItem["status"], string> = {
    available: isVi ? "Khả dụng" : "Available",
    beta: "Beta",
    in_development: isVi ? "Đang phát triển" : "In Development",
    planned: isVi ? "Kế hoạch" : "Planned",
  };

  const tasks = getHomeTasks(locale, isVi)

  return (
    <main className="w-full pb-24">
      <DocsHomeHero locale={locale} isVi={isVi} />

      {/* 2. Task-Oriented Discovery */}
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">
              {isVi ? "Bạn đang xây dựng gì?" : "What are you building?"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-fd-secondary-foreground">
              {isVi
                ? "Chọn đúng lộ trình kỹ thuật theo tác vụ thực tế của bạn."
                : "Jump straight into task-oriented guides backed by verified services."}
            </p>
          </div>
          <Link
            href={withLocale("/guides", locale)}
            className="text-sm font-medium text-fd-primary hover:underline shrink-0"
          >
            {isVi ? "Xem tất cả hướng dẫn →" : "All integration guides →"}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
          {tasks.map((task) => (
            <Link
              key={task.href}
              href={task.href}
              className="group flex items-start gap-4 py-4 px-4 -mx-4 rounded-xl hover:bg-fd-secondary transition-colors"
            >
              <span className="font-mono text-xs text-fd-primary pt-1 shrink-0">
                {task.index}
              </span>
              <div className="min-w-0">
                <div className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors flex items-center gap-1.5">
                  <span>{task.title}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </div>
                <p className="mt-1 text-sm text-fd-secondary-foreground leading-relaxed">
                  {task.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Full-Width Technical Quickstart Showcase */}
      <section className="w-full bg-fd-secondary/60 py-14 sm:py-16 my-4">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">
              {isVi
                ? "Tích hợp bằng HTTP tiêu chuẩn."
                : "Integrate with standard HTTP."}
            </h2>
            <p className="text-sm sm:text-base text-fd-secondary-foreground leading-relaxed">
              {isVi
                ? "VNTEZ IAM và Edge Storage sử dụng chuẩn OAuth 2.0 PKCE (S256) và REST/OpenAPI thuần túy. Bạn có thể dùng trực tiếp fetch, cURL, Python requests hoặc Go net/http mà không cần cài đặt SDK nội bộ."
                : "VNTEZ IAM and Edge Storage use standard OAuth 2.0 PKCE (S256) and REST contracts. Integrate with native fetch, cURL, Python requests, or Go net/http without proprietary client dependencies."}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-sm font-medium">
              <Link
                href={withLocale("/docs/cloud/vntez-iam/quickstart", locale)}
                className="text-fd-primary hover:underline"
              >
                {isVi ? "Đọc hướng dẫn Quickstart →" : "Read the Quickstart →"}
              </Link>
              <Link
                href={withLocale("/api-reference/oauth/exchangeAuthorizationCode", locale)}
                className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors"
              >
                {isVi ? "Thử trên Playground →" : "Try in Playground →"}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0">
            <QuickstartShowcase />
          </div>
        </div>
      </section>

      {/* 4. Infrastructure Discovery (Asymmetric Cloud Showcase + Integrated OpenAPI Links) */}
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">
              {isVi ? "Hạ tầng Cloud" : "Cloud infrastructure"}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-fd-secondary-foreground">
              {isVi
                ? "Các dịch vụ lõi kèm tài liệu tích hợp và đặc tả OpenAPI tải về trực tiếp."
                : "Core developer primitives with integrated guides, API references, and downloadable OpenAPI specs."}
            </p>
          </div>
          <Link
            href={withLocale("/cloud", locale)}
            className="text-sm font-medium text-fd-primary hover:underline shrink-0"
          >
            {isVi ? "Tổng quan Cloud →" : "Cloud overview →"}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {cloudProducts.map((item, idx) => (
            <div
              key={item.id}
              className={`rounded-2xl bg-fd-secondary p-6 sm:p-7 flex flex-col justify-between gap-6 ${
                idx === 0 ? "lg:col-span-6" : "lg:col-span-3"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <ProductIcon icon={item.icon} className="h-5 w-5 text-fd-primary" />
                  <span className="text-xs font-medium text-fd-muted-foreground">
                    {statusLabel[item.status]}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-fd-foreground">{item.name}</h3>
                <p className="mt-2 text-sm text-fd-secondary-foreground leading-relaxed">
                  {item.description[locale]}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium">
                <Link
                  href={withLocale(item.docsPath, locale)}
                  className="text-fd-primary hover:underline"
                >
                  {isVi ? "Tài liệu →" : "Read guides →"}
                </Link>
                {item.openApi && (
                  <>
                    <Link
                      href={withLocale(item.openApi.apiRefPath, locale)}
                      className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors"
                    >
                      API Reference
                    </Link>
                    <a
                      href={item.openApi.publicSpecUrl}
                      download
                      className="inline-flex items-center gap-1 font-mono text-xs text-fd-muted-foreground hover:text-fd-foreground transition-colors"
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
      </section>

      {/* 5. Compact Product Documentation Directory */}
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-fd-foreground">
              {isVi ? "Tài liệu Sản phẩm" : "Product documentation"}
            </h2>
            <p className="mt-1.5 text-sm text-fd-secondary-foreground">
              {isVi
                ? "Hướng dẫn sử dụng và quy trình làm việc cho từng ứng dụng độc lập."
                : "User manuals and operational workflows for VNTEZ applications."}
            </p>
          </div>
          <Link
            href={withLocale("/products", locale)}
            className="text-sm font-medium text-fd-primary hover:underline shrink-0"
          >
            {isVi ? "Tất cả sản phẩm →" : "All products →"}
          </Link>
        </div>

        <div className="divide-y divide-fd-border">
          {appProducts.map((prod) => (
            <Link
              key={prod.id}
              href={withLocale(prod.docsPath, locale)}
              className="group py-4 px-3 -mx-3 rounded-xl hover:bg-fd-secondary/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <ProductIcon
                  icon={prod.icon}
                  className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0 transition-colors"
                />
                <span className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                  {prod.name}
                </span>
                <span className="text-xs text-fd-muted-foreground">
                  · {statusLabel[prod.status]}
                </span>
              </div>
              <p className="text-sm text-fd-secondary-foreground sm:text-right">
                {prod.description[locale]}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <DocsHomeFooter locale={locale} isVi={isVi} />
    </main>
  );
}
