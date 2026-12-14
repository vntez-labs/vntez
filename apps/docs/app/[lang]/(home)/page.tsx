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
import { HeroArchitectureSvg } from "@/components/home/HeroArchitectureSvg";
import { QuickstartShowcase } from "@/components/home/QuickstartShowcase";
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

  const tasks = [
    {
      index: "01",
      title: isVi ? "Xác thực người dùng" : "Authenticate users",
      desc: isVi
        ? "Triển khai OAuth 2.0 PKCE (S256) và lấy phân quyền RBAC theo ứng dụng."
        : "Implement OAuth 2.0 PKCE (S256) and resolve app-scoped RBAC roles.",
      href: withLocale("/docs/cloud/vntez-iam/quickstart", locale),
    },
    {
      index: "02",
      title: isVi ? "Tải lên và quản lý tệp" : "Upload and manage files",
      desc: isVi
        ? "Gửi tệp đơn nhị phân/multipart hoặc tải phân mảnh 4 bước lên Cloudflare R2."
        : "Stream single binary uploads or 4-step chunked transfers to Cloudflare R2.",
      href: withLocale("/docs/cloud/edge-storage/single-upload", locale),
    },
    {
      index: "03",
      title: isVi ? "Tích hợp ứng dụng Web" : "Integrate an application",
      desc: isVi
        ? "Cấu hình redirect URI, kiểm tra state và bảo vệ phiên người dùng."
        : "Configure exact redirect URIs, validate state, and manage sessions.",
      href: withLocale("/docs/guides/web-authentication", locale),
    },
    {
      index: "04",
      title: isVi ? "Hiểu kiến trúc nền tảng" : "Understand platform architecture",
      desc: isVi
        ? "Ranh giới giữa dịch vụ công khai, quản trị nội bộ và các ứng dụng."
        : "Service boundaries across client apps, public APIs, and internal namespaces.",
      href: withLocale("/docs/guides/architecture", locale),
    },
    {
      index: "05",
      title: isVi ? "Khám phá API & Playground" : "Explore API endpoints",
      desc: isVi
        ? "Duyệt đặc tả OpenAPI 3.1/3.0, schema và thử gửi yêu cầu trực tiếp."
        : "Browse OpenAPI 3.1/3.0 schemas and test requests in the interactive playground.",
      href: withLocale("/api-reference", locale),
    },
    {
      index: "06",
      title: isVi ? "Giám sát vận hành Workers" : "Monitor application behavior",
      desc: isVi
        ? "Kiến trúc điều phối yêu cầu biên, xóa cache và telemetry."
        : "Edge request dispatch, cache invalidation, and operational telemetry.",
      href: withLocale("/docs/cloud/workers-hub", locale),
    },
  ];

  return (
    <main className="w-full pb-24">
      {/* 1. Developer Hero & Search */}
      <section className="w-full bg-gradient-to-b from-[#0078D4]/[0.045] via-transparent to-transparent dark:from-[#60A5FA]/[0.06]">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <h1 className="text-[clamp(2.25rem,4.5vw,3.35rem)] font-bold tracking-tight text-fd-foreground leading-[1.06]">
              {isVi
                ? "Xây dựng những điều thực sự có giá trị."
                : "Build something that matters."}
            </h1>
            <p className="text-base sm:text-lg text-fd-secondary-foreground max-w-xl leading-relaxed">
              {isVi
                ? "Tích hợp định danh, lưu trữ và dịch vụ số vào ứng dụng của bạn trên nền tảng VNTEZ."
                : "Integrate identity, storage and digital services into your applications with VNTEZ."}
            </p>

            <div className="pt-1">
              <HomeSearchButton
                label={
                  isVi
                    ? "Tìm kiếm tài liệu, endpoint, hướng dẫn..."
                    : "Search docs, endpoints, guides..."
                }
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={withLocale("/docs/cloud/vntez-iam/quickstart", locale)}
                className="inline-flex items-center gap-2 rounded-xl bg-fd-primary px-5 py-2.5 text-sm font-medium text-fd-primary-foreground hover:opacity-90 transition-opacity"
              >
                <span>{isVi ? "Bắt đầu ngay" : "Get started"}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={withLocale("/api-reference", locale)}
                className="inline-flex items-center gap-2 rounded-xl bg-fd-secondary px-5 py-2.5 text-sm font-medium text-fd-foreground hover:bg-fd-secondary/80 transition-colors"
              >
                <Terminal className="h-4 w-4" />
                <span>{isVi ? "Tài liệu API" : "API reference"}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0">
            <HeroArchitectureSvg />
          </div>
        </div>
      </section>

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

      {/* 6. Developer Resources Footer */}
      <footer className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 pt-14 mt-8 border-t border-fd-border">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="font-semibold text-fd-foreground mb-3">
              {isVi ? "API & Đặc tả" : "API & Specifications"}
            </div>
            <ul className="space-y-2 text-fd-secondary-foreground">
              <li>
                <Link href={withLocale("/api-reference", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Tài liệu API tương tác" : "Interactive API Reference"}
                </Link>
              </li>
              <li>
                <a href="/openapi/vntez-iam.openapi.json" download className="font-mono text-xs hover:text-fd-foreground">
                  vntez-iam.openapi.json
                </a>
              </li>
              <li>
                <a href="/openapi/edge-storage.openapi.json" download className="font-mono text-xs hover:text-fd-foreground">
                  edge-storage.openapi.json
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-fd-foreground mb-3">
              {isVi ? "Hướng dẫn & Kiến trúc" : "Guides & Architecture"}
            </div>
            <ul className="space-y-2 text-fd-secondary-foreground">
              <li>
                <Link href={withLocale("/docs/guides/architecture", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Kiến trúc hệ sinh thái" : "Ecosystem Architecture"}
                </Link>
              </li>
              <li>
                <Link href={withLocale("/docs/guides/web-authentication", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Xác thực Web (OAuth 2.0 PKCE)" : "Web Authentication Guide"}
                </Link>
              </li>
              <li>
                <Link href={withLocale("/docs/cloud/vntez-iam/troubleshooting", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Xử lý sự cố" : "Troubleshooting"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-fd-foreground mb-3">
              {isVi ? "Hệ sinh thái & Hỗ trợ" : "Ecosystem & Support"}
            </div>
            <ul className="space-y-2 text-fd-secondary-foreground">
              <li>
                <a href="https://vntez-console.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  VNTEZ Console
                </a>
              </li>
              <li>
                <a href="https://vntez-trust.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  Trust Center
                </a>
              </li>
              <li>
                <a href="https://vntez.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  VNTEZ Portal
                </a>
              </li>
              <li>
                <a href="https://github.com/hnamhocit" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  GitHub
                </a>
              </li>
              <li>
                <a href="mailto:hnamhocit@gmail.com" className="hover:text-fd-foreground">
                  hnamhocit@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </main>
  );
}
