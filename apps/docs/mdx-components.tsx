import defaultMdxComponents from "fumadocs-ui/mdx";
import { Callout } from "fumadocs-ui/components/callout";
import { Step, Steps } from "fumadocs-ui/components/steps";
import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { Mermaid } from "@/features/diagrams/ui/Mermaid";
import type { DocsMessages } from "@workspace/langs/docs";

type DiagramLabels = Pick<DocsMessages["ui"], "diagramZoomOut" | "diagramZoomIn" | "diagramFullscreen" | "diagramExitFullscreen">;

export function getMDXComponents(
  components?: Record<string, unknown>,
  diagramLabels?: DiagramLabels
) {
  const labels: DiagramLabels = diagramLabels ?? {
    diagramZoomOut: "Zoom out",
    diagramZoomIn: "Zoom in",
    diagramFullscreen: "View full screen",
    diagramExitFullscreen: "Exit full screen",
  };

  return {
    ...defaultMdxComponents,
    Callout,
    Step,
    Steps,
    Tab,
    Tabs,
    Mermaid: (props: Omit<React.ComponentProps<typeof Mermaid>, "labels">) => (
      <Mermaid {...props} labels={labels} />
    ),
    ...components,
  };
}
