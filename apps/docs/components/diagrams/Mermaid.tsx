"use client";

import { useEffect, useId, useState } from "react";

interface MermaidProps {
  chart: string;
  caption?: string;
}

export function Mermaid({ chart, caption }: MermaidProps) {
  const id = useId().replace(/:/g, "");
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isDark, setIsDark] = useState<boolean>(false);

  useEffect(() => {
    const sync = () =>
      setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: isDark ? "dark" : "neutral",
          fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
        });
        const rendered = await mermaid.render(`mermaid-${id}-${isDark ? "d" : "l"}`, chart.trim());
        if (!cancelled) {
          setSvg(rendered.svg);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to render diagram");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [chart, id, isDark]);

  return (
    <figure className="my-8 w-full overflow-x-auto rounded-xl bg-fd-secondary/40 p-5">
      {caption && (
        <figcaption className="mb-4 font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
          {caption}
        </figcaption>
      )}
      {error ? (
        <pre className="text-xs text-red-600 dark:text-red-400">{error}</pre>
      ) : svg ? (
        <div
          className="mermaid-chart flex justify-center [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="h-48 w-full animate-pulse rounded-lg bg-fd-secondary/60" />
      )}
    </figure>
  );
}
