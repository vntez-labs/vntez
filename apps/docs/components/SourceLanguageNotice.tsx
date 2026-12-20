import type { Locale } from "@workspace/langs";
import type { DocsMessages } from "@workspace/langs/docs";

export function SourceLanguageNotice({ locale, copy }: { locale: Locale; copy: DocsMessages["home"] }) {
  if (locale === "en") return null;
  return <p className="not-prose mb-6 rounded-lg border border-fd-border bg-fd-secondary px-4 py-3 text-sm text-fd-secondary-foreground">{copy.fallback}</p>;
}
