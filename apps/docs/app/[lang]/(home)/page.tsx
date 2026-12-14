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
  Terminal,
} from "lucide-react";
import { HomeSearchButton } from "@/components/HomeSearchButton";
import { withLocale } from "@/lib/i18n";
import {
  getApiProducts,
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
  const apiProducts = getApiProducts();

  const statusLabel: Record<ProductRegistryItem["status"], string> = {
    available: isVi ? "Khả dụng" : "Available",
    beta: "Beta",
    in_development: isVi ? "Đang phát triển" : "In Development",
    planned: isVi ? "Kế hoạch" : "Planned",
  };

  const startPaths = [
    {
      step: "01",
      title: isVi ? "Tích hợp xác thực VNTEZ IAM" : "Authenticate users with VNTEZ IAM",
      desc: isVi
        ? "Đăng ký ứng dụng, cấu hình redirect URI và triển khai OAuth 2.0 PKCE (S256)."
        : "Register an app, configure redirect URIs, and implement OAuth 2.0 PKCE (S256).",
      href: withLocale("/docs/cloud/vntez-iam/quickstart", locale),
    },
    {
      step: "02",
      title: isVi ? "Tải tệp lên Edge Storage" : "Upload files to Edge Storage",
      desc: isVi
        ? "Tải tệp đơn binary/multipart hoặc tải lên phân mảnh 4 bước bằng Bearer token."
        : "Stream single binary/multipart uploads or 4-step chunked transfers using IAM tokens.",
      href: withLocale("/docs/cloud/edge-storage/single-upload", locale),
    },
    {
      step: "03",
      title: isVi ? "Hiểu kiến trúc hệ sinh thái" : "Understand ecosystem architecture",
      desc: isVi
        ? "Ranh giới dịch vụ giữa ứng dụng, định danh tập trung và hạ tầng lưu trữ."
        : "Service boundaries across client applications, centralized IAM, and edge storage.",
      href: withLocale("/docs/guides/architecture", locale),
    },
  ];

  return (
    <main className="w-full pb-24">
      <section className="w-full bg-gradient-to-b from-[#0078D4]/[0.05] via-transparent to-transparent dark:from-[#60A5FA]/[0.07] border-b border-fd-border">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-fd-foreground max-w-2xl leading-[1.08]">
              {isVi
                ? "Tài liệu nền tảng và sản phẩm hệ sinh thái VNTEZ."
                : "Everything you need to build with VNTEZ."}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-fd-secondary-foreground max-w-xl leading-relaxed">
              {isVi
                ? "Hướng dẫn tích hợp hạ tầng Cloud, tài liệu sử dụng sản phẩm số và đặc tả OpenAPI tương tác."
                : "Guides for VNTEZ Cloud infrastructure, user manuals for independent digital products, and OpenAPI-driven API references."}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <HomeSearchButton
                label={
                  isVi
                    ? "Tìm kiếm tài liệu, endpoint..."
                    : "Search docs, endpoints, guides..."
                }
              />
              <Link
                href={withLocale("/docs/guides", locale)}
                className="inline-flex items-center gap-2 rounded-xl bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground hover:opacity-90 transition-opacity"
              >
                <span>{isVi ? "Bắt đầu ngay" : "Start building"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={withLocale("/api-reference", locale)}
                className="inline-flex items-center gap-2 rounded-xl bg-fd-secondary px-4 py-2.5 text-sm font-medium text-fd-foreground hover:bg-fd-secondary/80 transition-colors"
              >
                <Terminal className="h-4 w-4" />
                <span>{isVi ? "Tài liệu API" : "API Reference"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-xl border border-fd-border bg-fd-secondary/70 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-fd-border text-xs text-fd-muted-foreground font-mono">
                <span>POST /oauth/token</span>
                <span>OAuth 2.0 PKCE</span>
              </div>
              <pre className="p-4 text-xs sm:text-[13px] font-mono leading-relaxed overflow-x-auto text-fd-foreground">
                <code>{`const res = await fetch(
  "https://iam.hnamhocit.workers.dev/oauth/token",
  {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: authCode,
      client_id: "your-app-id",
      redirect_uri: "https://yourapp.example/callback",
      code_verifier: pkceVerifier,
    }),
  }
);`}</code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12">

        {/* Start Building */}
        <section className="py-14 border-b border-fd-border">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-fd-foreground">
                {isVi ? "Bắt đầu tích hợp" : "Start building"}
              </h2>
              <p className="mt-1.5 text-sm text-fd-muted-foreground">
                {isVi
                  ? "Lộ trình thực hành theo từng mục tiêu triển khai."
                  : "Task-oriented onboarding paths backed by verified production services."}
              </p>
            </div>
            <Link
              href={withLocale("/guides", locale)}
              className="text-sm font-medium text-fd-primary hover:underline shrink-0"
            >
              {isVi ? "Tất cả hướng dẫn →" : "All guides →"}
            </Link>
          </div>

          <div className="divide-y divide-fd-border">
            {startPaths.map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-5 hover:bg-fd-secondary/40 px-3 -mx-3 rounded-xl transition-colors"
              >
                <div className="flex items-start sm:items-center gap-4">
                  <span className="font-mono text-xs text-fd-muted-foreground pt-0.5 sm:pt-0">
                    {item.step}
                  </span>
                  <div>
                    <div className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                      {item.title}
                    </div>
                    <p className="mt-0.5 text-sm text-fd-muted-foreground">{item.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
              </Link>
            ))}
          </div>
        </section>

        {/* Cloud Infrastructure */}
        <section className="py-14 border-b border-fd-border">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-fd-foreground">
                {isVi ? "Hạ tầng Cloud" : "Cloud infrastructure"}
              </h2>
              <p className="mt-1.5 text-sm text-fd-muted-foreground">
                {isVi
                  ? "Định danh, lưu trữ đối tượng chuẩn S3 và vận hành biên."
                  : "Identity, S3-compatible edge storage, and operational runtime services."}
              </p>
            </div>
            <Link
              href={withLocale("/cloud", locale)}
              className="text-sm font-medium text-fd-primary hover:underline shrink-0"
            >
              {isVi ? "Xem Cloud →" : "Cloud overview →"}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {cloudProducts.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-fd-secondary/45 p-6 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <ProductIcon icon={item.icon} className="h-5 w-5 text-fd-primary" />
                    <span className="text-xs font-medium text-fd-muted-foreground">
                      {statusLabel[item.status]}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-fd-foreground">{item.name}</h3>
                  <p className="mt-2 text-sm text-fd-muted-foreground leading-relaxed">
                    {item.description[locale]}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                  <Link
                    href={withLocale(item.docsPath, locale)}
                    className="text-fd-primary hover:underline"
                  >
                    {isVi ? "Đọc tài liệu →" : "Read guides →"}
                  </Link>
                  {item.openApi && (
                    <Link
                      href={withLocale(item.openApi.apiRefPath, locale)}
                      className="text-fd-muted-foreground hover:text-fd-foreground"
                    >
                      API Reference
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Product Documentation */}
        <section className="py-14 border-b border-fd-border">
          <div className="flex items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-fd-foreground">
                {isVi ? "Tài liệu Sản phẩm" : "Product documentation"}
              </h2>
              <p className="mt-1.5 text-sm text-fd-muted-foreground">
                {isVi
                  ? "Hướng dẫn sử dụng và quy trình vận hành cho từng ứng dụng độc lập."
                  : "User-oriented manuals and workflows for VNTEZ applications."}
              </p>
            </div>
            <Link
              href={withLocale("/products", locale)}
              className="text-sm font-medium text-fd-primary hover:underline shrink-0"
            >
              {isVi ? "Tất cả sản phẩm →" : "All products →"}
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {appProducts.map((prod) => (
              <Link
                key={prod.id}
                href={withLocale(prod.docsPath, locale)}
                className="group rounded-2xl bg-fd-secondary/35 hover:bg-fd-secondary/70 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <ProductIcon
                      icon={prod.icon}
                      className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary transition-colors"
                    />
                    <span className="text-[11px] text-fd-muted-foreground">
                      {statusLabel[prod.status]}
                    </span>
                  </div>
                  <h3 className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                    {prod.name}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-fd-muted-foreground leading-relaxed">
                    {prod.description[locale]}
                  </p>
                </div>
                <span className="text-xs font-medium text-fd-primary">
                  {isVi ? "Xem hướng dẫn →" : "Open docs →"}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Secondary API Reference Directory */}
        <section className="py-14">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-fd-foreground">
                {isVi ? "Tài liệu OpenAPI & Playground" : "API Reference & OpenAPI specs"}
              </h2>
              <p className="mt-1.5 text-sm text-fd-muted-foreground">
                {isVi
                  ? "Sinh tự động từ đặc tả OpenAPI đã kiểm chứng, kèm trình thử nghiệm yêu cầu tích hợp."
                  : "Generated directly from verified OpenAPI specifications with built-in request execution."}
              </p>
            </div>
            <Link
              href={withLocale("/api-reference", locale)}
              className="text-sm font-medium text-fd-primary hover:underline shrink-0"
            >
              {isVi ? "Mở API Reference →" : "Open API Reference →"}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {apiProducts.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-fd-secondary/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-fd-foreground">{item.name}</span>
                    <span className="font-mono text-xs text-fd-muted-foreground">
                      OpenAPI {item.openApi!.openApiVersion} · v{item.openApi!.apiVersion}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-mono text-fd-muted-foreground">
                    {item.openApi!.baseUrl}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0 text-xs font-medium">
                  <Link
                    href={withLocale(item.openApi!.apiRefPath, locale)}
                    className="rounded-lg bg-fd-primary px-3.5 py-2 text-fd-primary-foreground hover:opacity-90"
                  >
                    {isVi ? "Mở Playground" : "Open Reference"}
                  </Link>
                  <a
                    href={item.openApi!.publicSpecUrl}
                    download
                    className="inline-flex items-center gap-1 text-fd-muted-foreground hover:text-fd-foreground"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>JSON</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
