import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { baseOptions } from "@/lib/layout.shared";
import { getApiSource } from "@/lib/openapi";

export default async function ApiReferenceLayout({
  params,
  children,
}: {
  params: Promise<{ lang: string }>;
  children: ReactNode;
}) {
  const { lang } = await params;
  const apiSource = await getApiSource();

  return (
    <DocsLayout tree={apiSource.pageTree} {...baseOptions(lang)}>
      {children}
    </DocsLayout>
  );
}
