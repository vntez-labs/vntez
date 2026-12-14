import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { withLocale } from "@/lib/i18n";

export function baseOptions(locale: string): BaseLayoutProps {
  const isVi = locale === "vi";

  return {
    i18n: true,
    nav: {
      title: (
        <span className="inline-flex items-center gap-2 font-semibold tracking-tight">
          <img
            src="/logo.png"
            alt="VNTEZ"
            className="h-5 w-5 rounded object-contain"
          />
          <span>vntez</span>
          <span className="font-mono text-xs font-normal text-fd-muted-foreground">
            docs
          </span>
        </span>
      ),
      url: withLocale("/", locale),
    },
    githubUrl: "https://github.com/hnamhocit",
    links: [
      {
        text: isVi ? "Cloud" : "Cloud",
        url: withLocale("/cloud", locale),
        active: "nested-url",
      },
      {
        text: isVi ? "Sản phẩm" : "Products",
        url: withLocale("/products", locale),
        active: "nested-url",
      },
      {
        text: isVi ? "Hướng dẫn" : "Guides",
        url: withLocale("/guides", locale),
        active: "nested-url",
      },
      {
        text: isVi ? "Tài liệu API" : "API Reference",
        url: withLocale("/api-reference", locale),
        active: "nested-url",
      },
      {
        text: "Console",
        url: "https://vntez-console.vercel.app",
        external: true,
      },
    ],
  };
}
