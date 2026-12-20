import type { WebCopy } from "@/i18n/copy"

export function BlogSourceLanguageNotice({ copy }: { copy: WebCopy }) {
  return (
    <aside role="note" className="rounded-2xl bg-muted/60 px-5 py-3 text-sm text-muted-foreground">
      {copy("Article titles, summaries and body text are displayed in their original publication language.")}
    </aside>
  )
}
