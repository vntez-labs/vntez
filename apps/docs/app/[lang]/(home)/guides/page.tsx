import Link from "next/link";
import type { Metadata } from "next";
import { withLocale } from "@/lib/i18n";
import { createDocsPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang: rawLang } = await params;
  const lang = rawLang === "vi" ? "vi" : "en";
  const title =
    lang === "vi" ? "Hướng dẫn tích hợp & kiến trúc" : "Integration Guides & Architecture";
  const description =
    lang === "vi"
      ? "Hướng dẫn theo tác vụ cho OAuth 2.0, VNTEZ Cloud và kiến trúc hệ sinh thái."
      : "Task-based guides for OAuth 2.0, VNTEZ Cloud, and ecosystem architecture.";

  return createDocsPageMetadata({ title, description, lang, path: `/${lang}/guides` });
}

export default async function GuidesHubPage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = lang === "vi" ? "vi" : "en";
  const isVi = locale === "vi";

  const guides = [
    {
      title: isVi ? "Bắt đầu với VNTEZ" : "Start building with VNTEZ",
      desc: isVi
        ? "Tổng quan lộ trình kết nối các dịch vụ Cloud bằng HTTP tiêu chuẩn."
        : "Recommended onboarding paths across VNTEZ Cloud services.",
      href: withLocale("/docs/guides", locale),
    },
    {
      title: isVi ? "Kiến trúc hệ sinh thái" : "Ecosystem architecture",
      desc: isVi
        ? "Sơ đồ ranh giới dịch vụ giữa ứng dụng, VNTEZ IAM và Edge Storage."
        : "Verified service boundaries across applications, IAM, and Edge Storage.",
      href: withLocale("/docs/guides/architecture", locale),
    },
    {
      title: isVi ? "Xác thực cho ứng dụng Web" : "Web application authentication",
      desc: isVi
        ? "Tích hợp đầy đủ OAuth 2.0 PKCE (S256) và lấy phân quyền RBAC."
        : "End-to-end OAuth 2.0 PKCE (S256) sign-in and app-scoped RBAC resolution.",
      href: withLocale("/docs/guides/web-authentication", locale),
    },
    {
      title: isVi ? "Tải tệp lên Edge Storage" : "Edge Storage single & multipart uploads",
      desc: isVi
        ? "Tải tệp trực tiếp hoặc tải phân mảnh 4 bước lên Cloudflare R2."
        : "Upload binary files or large multipart objects to Cloudflare R2.",
      href: withLocale("/docs/cloud/edge-storage", locale),
    },
  ];

  return (
    <main className="w-full px-5 sm:px-8 lg:px-12 xl:px-16 py-14">
      <div className="mx-auto max-w-5xl">
        <p className="font-mono text-xs text-fd-primary mb-3">
          {isVi ? "Hướng dẫn thực hành" : "Guides"}
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-fd-foreground">
          {isVi ? "Hướng dẫn tích hợp & Kiến trúc" : "Integration guides & architecture"}
        </h1>
        <p className="mt-3 text-base text-fd-muted-foreground max-w-2xl leading-relaxed">
          {isVi
            ? "Các bài hướng dẫn theo mục tiêu cụ thể, sử dụng HTTP tiêu chuẩn và hợp đồng đã kiểm chứng."
            : "Task-oriented guides built around standard HTTP clients and verified backend contracts."}
        </p>

        <div className="mt-10 divide-y divide-fd-border border-t border-fd-border">
          {guides.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="group block py-6 hover:bg-fd-secondary/40 px-3 -mx-3 rounded-xl transition-colors"
            >
              <h2 className="text-lg font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">
                {g.title}
              </h2>
              <p className="mt-1 text-sm text-fd-muted-foreground">{g.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
