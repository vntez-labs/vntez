import defaultMdxComponents from "fumadocs-ui/mdx";
import { Callout } from "fumadocs-ui/components/callout";

export function getMDXComponents(components?: Record<string, unknown>) {
  return {
    ...defaultMdxComponents,
    Callout,
    ...components,
  };
}
