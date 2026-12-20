"use client";

import { IconSearch as Search } from "@workspace/ui/icons"
import { useSearchContext } from "fumadocs-ui/contexts/search";

export function HomeSearchButton({ label }: { label: string }) {
  const { setOpenSearch } = useSearchContext();

  return (
    <button
      type="button"
      onClick={() => setOpenSearch(true)}
      className="inline-flex items-center justify-between gap-4 rounded-xl border border-fd-border bg-fd-background hover:bg-fd-secondary/60 px-4 py-2.5 text-sm text-fd-muted-foreground hover:text-fd-foreground transition-colors cursor-pointer w-full sm:max-w-sm"
    >
      <span className="inline-flex items-center gap-2.5 min-w-0">
        <Search className="h-4 w-4 shrink-0 text-fd-primary" />
        <span className="truncate whitespace-nowrap">{label}</span>
      </span>
      <kbd className="font-mono text-xs px-2 py-0.5 rounded bg-fd-secondary text-fd-muted-foreground shrink-0">
        ⌘K
      </kbd>
    </button>
  );
}
