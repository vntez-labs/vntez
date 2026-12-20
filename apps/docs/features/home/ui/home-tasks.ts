import type { DocsMessages } from "@workspace/langs/docs";
import { withLocale, type Locale } from "@/lib/i18n";

export function getHomeTasks(locale: Locale, tasks: DocsMessages["home"]["tasks"]) {
  const paths = [
    "/docs/cloud/vntez-iam/quickstart",
    "/docs/cloud/edge-storage/single-upload",
    "/docs/guides/web-authentication",
    "/docs/guides/architecture",
    "/api-reference",
    "/docs/cloud/workers-hub",
  ];

  return tasks.map((task, index) => ({
    index: String(index + 1).padStart(2, "0"),
    title: task.title,
    desc: task.description,
    href: withLocale(paths[index], locale),
  }));
}
