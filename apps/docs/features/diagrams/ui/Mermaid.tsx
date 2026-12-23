"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconArrowsMaximize, IconArrowsMinimize, IconMinus, IconPlus } from "@workspace/ui/icons";
import { Button } from "@workspace/ui/components/button";

interface MermaidProps {
  chart: string;
  caption?: string;
  labels: {
    diagramZoomOut: string;
    diagramZoomIn: string;
    diagramFullscreen: string;
    diagramExitFullscreen: string;
  };
}

export function Mermaid({ chart, caption, labels }: MermaidProps) {
  const id = useId().replace(/:/g, "");
  const figureRef = useRef<HTMLElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [isDark, setIsDark] = useState<boolean>(false);
  const [zoom, setZoom] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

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
    const sync = () => setIsFullscreen(document.fullscreenElement === figureRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  const changeZoom = (amount: number) => {
    setZoom((current) => Math.min(2.5, Math.max(0.5, current + amount)));
  };

  const toggleFullscreen = async () => {
    const figure = figureRef.current;
    if (!figure) return;
    try {
      if (document.fullscreenElement === figure) await document.exitFullscreen();
      else await figure.requestFullscreen();
    } catch {
      setIsFullscreen(false);
    }
  };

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
    <figure
      ref={figureRef}
      className={`my-8 w-full rounded-xl bg-fd-secondary/40 p-5 ${isFullscreen ? "fixed inset-0 z-[100] m-0 flex h-screen w-screen flex-col overflow-hidden rounded-none bg-fd-background p-6" : "overflow-hidden"}`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {caption ? (
          <figcaption className="min-w-0 font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
            {caption}
          </figcaption>
        ) : <span />}
        <div role="group" aria-label="Diagram controls" className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.diagramZoomOut} title={labels.diagramZoomOut} disabled={zoom <= 0.5} onClick={() => changeZoom(-0.25)}>
            <IconMinus className="size-4" />
          </Button>
          <span className="min-w-12 text-center text-xs tabular-nums text-fd-muted-foreground">{Math.round(zoom * 100)}%</span>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={labels.diagramZoomIn} title={labels.diagramZoomIn} disabled={zoom >= 2.5} onClick={() => changeZoom(0.25)}>
            <IconPlus className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={isFullscreen ? labels.diagramExitFullscreen : labels.diagramFullscreen} title={isFullscreen ? labels.diagramExitFullscreen : labels.diagramFullscreen} onClick={() => void toggleFullscreen()}>
            {isFullscreen ? <IconArrowsMinimize className="size-4" /> : <IconArrowsMaximize className="size-4" />}
          </Button>
        </div>
      </div>
      {error ? (
        <pre className="text-xs text-red-600 dark:text-red-400">{error}</pre>
      ) : svg ? (
        <div className={isFullscreen ? "min-h-0 flex-1 overflow-auto" : "w-full overflow-auto"}>
          <div
            className="mermaid-chart flex w-full justify-center [&_svg]:h-auto [&_svg]:max-w-full"
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: zoom > 1 ? "top left" : "top center",
            }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </div>
      ) : (
        <div className={isFullscreen ? "h-full min-h-48 w-full animate-pulse rounded-lg bg-fd-secondary/60" : "h-48 w-full animate-pulse rounded-lg bg-fd-secondary/60"} />
      )}
    </figure>
  );
}
