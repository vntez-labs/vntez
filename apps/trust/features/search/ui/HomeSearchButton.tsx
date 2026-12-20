"use client";

import { IconSearch as Search } from "@workspace/ui/icons"
import { useSearchContext } from "fumadocs-ui/contexts/search";

export function HomeSearchButton({
  label,
  variant = "default",
}: {
  label: string;
  variant?: "default" | "dark-hero";
}) {
  const { setOpenSearch } = useSearchContext();

  const surfaceClass =
    variant === "dark-hero"
      ? "border border-white/15 bg-white/[0.06] hover:bg-white/[0.11] text-zinc-300 hover:text-white"
      : "border border-fd-border bg-fd-background hover:bg-fd-secondary/60 text-fd-muted-foreground hover:text-fd-foreground";

  const kbdClass =
    variant === "dark-hero"
      ? "bg-white/10 text-zinc-300"
      : "bg-fd-secondary text-fd-muted-foreground";

  return (
    <button
      type="button"
      onClick={() => setOpenSearch(true)}
      className={`inline-flex items-center justify-between gap-4 rounded-xl px-4 py-3 text-sm transition-colors cursor-pointer w-full sm:max-w-md ${surfaceClass}`}
    >
      <span className="inline-flex items-center gap-2.5 min-w-0">
        <Search className="h-4 w-4 shrink-0 text-[#60A5FA]" />
        <span className="truncate whitespace-nowrap">{label}</span>
      </span>
      <kbd
        className={`font-mono text-xs px-2 py-0.5 rounded shrink-0 ${kbdClass}`}
      >
        ⌘K
      </kbd>
    </button>
  );
}
