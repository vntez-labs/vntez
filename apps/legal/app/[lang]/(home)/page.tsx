import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { HomeSearchButton } from "@/components/HomeSearchButton";
import { withLocale } from "@/lib/i18n";
import { TRUST_PRODUCT_REGISTRY } from "@/lib/registry/legal-products";

export default async function TrustCenterHome({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang === "vi" ? "vi" : "en";
  const isVi = locale === "vi";

  const platformPolicies = [
    {
      title: isVi ? "Điều khoản Sử dụng" : "Terms of Service",
      desc: isVi
        ? "Điều khoản chung điều chỉnh việc truy cập nền tảng và dịch vụ VNTEZ."
        : "Baseline terms governing access to VNTEZ platforms, cloud services, and applications.",
      href: withLocale("/policies/terms", locale),
    },
    {
      title: isVi ? "Chính sách Bảo mật" : "Privacy Policy",
      desc: isVi
        ? "Cách thu thập, xử lý, lưu trữ và bảo vệ dữ liệu cá nhân."
        : "How personal data is collected, processed, stored, and protected across the ecosystem.",
      href: withLocale("/policies/privacy", locale),
    },
    {
      title: isVi ? "Chính sách Sử dụng Hợp lệ" : "Acceptable Use Policy",
      desc: isVi
        ? "Các hành vi bị cấm và quy chuẩn sử dụng tài nguyên an toàn."
        : "Prohibited activities and responsible usage standards for VNTEZ services.",
      href: withLocale("/docs/platform/acceptable-use", locale),
    },
    {
      title: isVi ? "Chính sách Cookie" : "Cookie Policy",
      desc: isVi
        ? "Cookie phiên thiết yếu và bộ nhớ trình duyệt cho xác thực và giao diện."
        : "Essential session storage used for authentication and interface preferences.",
      href: withLocale("/docs/platform/cookies", locale),
    },
    {
      title: isVi ? "Chính sách Tài khoản & Định danh" : "Account & Identity Policy",
      desc: isVi
        ? "Định danh tập trung qua VNTEZ IAM và vòng đời tài khoản."
        : "Centralized VNTEZ IAM authentication, app isolation, and account lifecycle.",
      href: withLocale("/docs/platform/account-identity", locale),
    },
  ];

  const securityLinks = [
    {
      title: isVi ? "Thực hành Bảo mật" : "Security Practices",
      desc: isVi
        ? "Các biện pháp bảo mật tầng truyền tải và xác thực."
        : "Transport, authentication, and isolation controls.",
      href: withLocale("/security", locale),
    },
    {
      title: isVi ? "Lưu trữ & Xóa dữ liệu" : "Data Retention & Deletion",
      desc: isVi
        ? "Thời gian lưu trữ tài khoản, tệp tin và quy trình xóa."
        : "Account, object storage, and deletion timelines.",
      href: withLocale("/docs/security/data-retention", locale),
    },
    {
      title: isVi ? "Bên xử lý phụ (Subprocessors)" : "Third-Party Subprocessors",
      desc: isVi
        ? "Các nhà cung cấp hạ tầng đang vận hành dịch vụ."
        : "Infrastructure providers supporting VNTEZ services.",
      href: withLocale("/docs/security/subprocessors", locale),
    },
    {
      title: isVi ? "Báo cáo lỗ hổng bảo mật" : "Vulnerability Reporting",
      desc: isVi
        ? "Kênh tiếp nhận và phối hợp xử lý lỗ hổng an toàn."
        : "Responsible disclosure process and contact.",
      href: withLocale("/docs/security/vulnerability-reporting", locale),
    },
    {
      title: isVi ? "Yêu cầu về Dữ liệu Cá nhân" : "Data Subject Requests",
      desc: isVi
        ? "Quy trình yêu cầu truy cập, chỉnh sửa hoặc xóa dữ liệu."
        : "How to request data access, correction, or removal.",
      href: withLocale("/docs/security/data-subject-requests", locale),
    },
  ];

  const commitmentLinks = [
    {
      title: isVi ? "Cam kết dịch vụ & Khả dụng" : "Service Commitments & Availability",
      desc: isVi
        ? "Nguyên tắc vận hành thực tế và thông báo sự cố."
        : "Current best-effort availability and support channels.",
      href: withLocale("/sla", locale),
    },
    {
      title: isVi ? "Giới hạn dịch vụ hiện tại" : "Service Limitations",
      desc: isVi
        ? "Phạm vi giao thức OAuth, lưu trú dữ liệu và hạn mức."
        : "Protocol scope, global edge routing, and quota boundaries.",
      href: withLocale("/docs/commitments/limitations", locale),
    },
    {
      title: isVi ? "Bảo trì & Hỗ trợ kỹ thuật" : "Maintenance & Support Policy",
      desc: isVi
        ? "Kênh hỗ trợ kỹ thuật và thông báo bảo trì hệ thống."
        : "Support channels and planned maintenance notices.",
      href: withLocale("/docs/commitments/maintenance-support", locale),
    },
  ];

  return (
    <main className="w-full pb-24">
      {/* Editorial Hero with subtle blue-tinted surface + lightweight SVG shield */}
      <section className="w-full bg-gradient-to-b from-[#0078D4]/[0.05] via-transparent to-transparent dark:from-[#60A5FA]/[0.07] border-b border-fd-border">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-8">
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-fd-foreground leading-[1.08] max-w-2xl">
              {isVi
                ? "Niềm tin bắt đầu từ sự minh bạch."
                : "Trust starts with transparency."}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-fd-secondary-foreground max-w-2xl leading-relaxed">
              {isVi
                ? "Trung tâm tài liệu pháp lý, quyền riêng tư, bảo mật và cam kết vận hành cho toàn bộ hệ sinh thái VNTEZ."
                : "Centralized policies, product disclosures, security practices, and operational commitments across the VNTEZ ecosystem."}
            </p>
            <div className="mt-8">
              <HomeSearchButton
                label={
                  isVi
                    ? "Tìm kiếm chính sách, điều khoản, bảo mật..."
                    : "Search policies, terms, security..."
                }
              />
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-4 justify-end">
            <svg
              viewBox="0 0 200 200"
              className="w-44 h-44 text-fd-primary"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="100"
                cy="100"
                r="88"
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeWidth="1.5"
              />
              <circle
                cx="100"
                cy="100"
                r="66"
                stroke="currentColor"
                strokeOpacity="0.18"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <path
                d="M100 34L150 56V98C150 132 128.5 161 100 170C71.5 161 50 132 50 98V56L100 34Z"
                fill="currentColor"
                fillOpacity="0.08"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path
                d="M82 102L94 114L120 88"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12">
        {/* 1. Platform Policies — Two-column editorial layout */}
        <section className="py-14 border-b border-fd-border">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-fd-foreground">
              {isVi ? "Chính sách Nền tảng" : "Platform policies"}
            </h2>
            <p className="mt-1.5 text-sm text-fd-secondary-foreground">
              {isVi
                ? "Các chính sách chung áp dụng xuyên suốt nền tảng, trừ khi có điều khoản riêng theo sản phẩm."
                : "Foundational policies governing the VNTEZ ecosystem unless superseded by product-specific terms."}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2">
            {platformPolicies.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-start justify-between gap-4 py-4 px-4 -mx-4 rounded-xl hover:bg-fd-secondary transition-colors"
              >
                <div>
                  <div className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                    {item.title}
                  </div>
                  <p className="mt-1 text-sm text-fd-secondary-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0 mt-1 transition-colors" />
              </Link>
            ))}
          </div>
        </section>

        {/* 2. Policies by Product — Compact tiles from TRUST_PRODUCT_REGISTRY */}
        <section className="py-14 border-b border-fd-border">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-fd-foreground">
              {isVi ? "Chính sách theo Sản phẩm" : "Policies by product"}
            </h2>
            <p className="mt-1.5 text-sm text-fd-secondary-foreground">
              {isVi
                ? "Điều khoản và thông tin xử lý dữ liệu riêng cho từng sản phẩm trong hệ sinh thái."
                : "Product-specific terms and data handling disclosures for registered VNTEZ products."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {TRUST_PRODUCT_REGISTRY.map((prod) => (
              <div
                key={prod.id}
                className="rounded-xl bg-fd-secondary p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="font-semibold text-fd-foreground">{prod.name}</h3>
                  <p className="mt-1.5 text-sm text-fd-secondary-foreground leading-relaxed">
                    {prod.description[locale]}
                  </p>
                </div>
                <div className="flex items-center gap-4 text-[13px] font-medium pt-1">
                  <Link
                    href={withLocale(prod.termsPath, locale)}
                    className="text-fd-primary hover:underline"
                  >
                    {isVi ? "Điều khoản" : "Terms"}
                  </Link>
                  <Link
                    href={withLocale(prod.privacyPath, locale)}
                    className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors"
                  >
                    {isVi ? "Bảo mật" : "Privacy"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3 & 4. Security & Privacy + Service Commitments */}
        <section className="py-14 border-b border-fd-border grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold text-fd-foreground mb-6">
              {isVi ? "Bảo mật & Quyền riêng tư" : "Security and privacy"}
            </h2>
            <div className="space-y-1">
              {securityLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 py-3 px-3 -mx-3 rounded-xl hover:bg-fd-secondary transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                      {item.title}
                    </div>
                    <div className="text-sm text-fd-secondary-foreground">{item.desc}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-fd-foreground mb-6">
              {isVi ? "Cam kết Dịch vụ" : "Service commitments"}
            </h2>
            <div className="space-y-1">
              {commitmentLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between gap-4 py-3 px-3 -mx-3 rounded-xl hover:bg-fd-secondary transition-colors"
                >
                  <div>
                    <div className="text-sm font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                      {item.title}
                    </div>
                    <div className="text-sm text-fd-secondary-foreground">{item.desc}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 5 & 6. Recent Policy Updates + Legal & Privacy Contact */}
        <section className="py-14 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="text-xl font-bold text-fd-foreground mb-3">
              {isVi ? "Cập nhật chính sách gần đây" : "Recent policy updates"}
            </h2>
            <p className="text-sm text-fd-secondary-foreground leading-relaxed mb-4">
              {isVi
                ? "2026-12-15 — Hợp nhất Trung tâm Tin cậy VNTEZ (v2.0-draft), gỡ bỏ các cam kết chưa kiểm chứng và bổ sung trang chính sách riêng cho từng sản phẩm."
                : "2026-12-15 — Consolidated VNTEZ Trust Center (v2.0-draft), removed unverified uptime/certification claims, and added product-specific disclosures."}
            </p>
            <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
              <Link
                href={withLocale("/changelog", locale)}
                className="text-fd-primary hover:underline"
              >
                {isVi ? "Nhật ký thay đổi →" : "Policy changelog →"}
              </Link>
              <Link
                href={withLocale("/docs/transparency/historical-versions", locale)}
                className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors"
              >
                {isVi ? "Phiên bản lịch sử →" : "Historical versions →"}
              </Link>
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-fd-foreground mb-3">
              {isVi ? "Liên hệ Pháp lý & Quyền riêng tư" : "Legal and privacy contact"}
            </h2>
            <p className="text-sm text-fd-secondary-foreground leading-relaxed mb-4">
              {isVi
                ? "Vận hành bởi VNTEZ / Hoàng Nam. Liên hệ trực tiếp cho các yêu cầu dữ liệu cá nhân, pháp lý hoặc báo cáo bảo mật."
                : "Operated by VNTEZ / Hoàng Nam. Contact us directly for privacy requests, legal inquiries, or security disclosures."}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-sm text-fd-foreground">
              <a
                href="mailto:hnamhocit@gmail.com"
                className="inline-flex items-center gap-2 hover:text-fd-primary transition-colors"
              >
                <Mail className="h-4 w-4 text-fd-primary" />
                <span>hnamhocit@gmail.com</span>
              </a>
              <span className="inline-flex items-center gap-2 text-fd-secondary-foreground">
                <Phone className="h-4 w-4 text-fd-primary" />
                <span>0335574737 (Zalo / Phone)</span>
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
