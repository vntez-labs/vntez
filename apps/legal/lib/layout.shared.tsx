import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { withLocale } from "@/lib/i18n";

function trustBrandTitle() {
  return (
    <span className="inline-flex items-center gap-2 font-semibold tracking-tight text-fd-foreground">
      <img
        src="/logo.png"
        alt="VNTEZ"
        className="h-5 w-5 rounded object-contain"
      />
      <span>vntez</span>
      <span className="text-xs font-normal text-fd-muted-foreground">
        Trust Center
      </span>
    </span>
  );
}

export function homeLayoutOptions(locale: string): BaseLayoutProps {
  const isVi = locale === "vi";

  return {
    i18n: true,
    nav: {
      title: trustBrandTitle(),
      url: withLocale("/", locale),
    },
    links: [
      {
        text: isVi ? "Chính sách nền tảng" : "Platform Policies",
        url: withLocale("/policies/terms", locale),
      },
      {
        text: isVi ? "Bảo mật & Quyền riêng tư" : "Security & Privacy",
        url: withLocale("/security", locale),
      },
      {
        text: isVi ? "Cam kết dịch vụ" : "Service Commitments",
        url: withLocale("/sla", locale),
      },
      {
        text: isVi ? "Nhật ký thay đổi" : "Changelog",
        url: withLocale("/changelog", locale),
      },
    ],
  };
}

/**
 * DocsLayout uses the 5-category page tree directly without duplicating
 * top-level category links in the sidebar.
 */
export function docsLayoutOptions(locale: string): BaseLayoutProps {
  const isVi = locale === "vi";

  return {
    i18n: true,
    nav: {
      title: trustBrandTitle(),
      url: withLocale("/", locale),
    },
    links: [
      {
        text: isVi ? "Trang chủ Trust Center" : "Trust Center Home",
        url: withLocale("/", locale),
      },
    ],
  };
}

// Backwards-compatible alias if any internal caller still imports baseOptions
export const baseOptions = docsLayoutOptions;
