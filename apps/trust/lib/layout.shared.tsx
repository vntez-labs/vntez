import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";
import { trustMessagesByLocale } from "@workspace/langs/trust";
import { getLocale, withLocale } from "@/lib/i18n";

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
  const labels = trustMessagesByLocale[getLocale(locale)].nav;

  return {
    i18n: true,
    nav: {
      title: trustBrandTitle(),
      url: withLocale("/", locale),
    },
    links: [
      {
        text: labels.platform,
        url: withLocale("/policies/terms", locale),
      },
      {
        text: labels.security,
        url: withLocale("/security", locale),
      },
      {
        text: labels.commitments,
        url: withLocale("/sla", locale),
      },
      {
        text: labels.changelog,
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
  const label = trustMessagesByLocale[getLocale(locale)].nav.home;

  return {
    i18n: true,
    nav: {
      title: trustBrandTitle(),
      url: withLocale("/", locale),
    },
    links: [
      {
        text: label,
        url: withLocale("/", locale),
      },
    ],
  };
}

// Backwards-compatible alias if any internal caller still imports baseOptions
export const baseOptions = docsLayoutOptions;
