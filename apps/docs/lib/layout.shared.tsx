import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { docsMessagesByLocale } from "@workspace/langs/docs";
import { getLocale, withLocale } from "@/lib/i18n";

export function baseOptions(locale: string): BaseLayoutProps {
  const labels = docsMessagesByLocale[getLocale(locale)].nav;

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
        text: labels.startHere,
        url: withLocale("/docs/guides", locale),
        active: "nested-url",
      },
      {
        text: labels.cloud,
        url: withLocale("/cloud", locale),
        active: "nested-url",
      },
      {
        text: labels.guides,
        url: withLocale("/guides", locale),
        active: "nested-url",
      },
      {
        text: labels.sdk,
        url: withLocale("/sdk", locale),
        active: "nested-url",
      },
      {
        text: labels.api,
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
