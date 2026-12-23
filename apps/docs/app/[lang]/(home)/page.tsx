import Link from "next/link";
import { IconActivity as Activity, IconArrowRight as ArrowRight, IconDownload as Download, IconServer as HardDrive, IconShield as Shield } from "@workspace/ui/icons"
import { getDocsMessages } from "@workspace/langs/docs";
import { DocsHomeHero } from "@/features/home/ui/DocsHomeHero";
import { DocsHomeFooter } from "@/features/home/ui/DocsHomeFooter";
import { getHomeTasks } from "@/features/home/ui/home-tasks";
import { getLocale, withLocale } from "@/lib/i18n";
import { getProductsByCategory, type ProductRegistryItem } from "@/lib/registry/products";

function ProductIcon({ icon, className }: { icon: ProductRegistryItem["icon"]; className?: string }) {
  const icons = { shield: Shield, "hard-drive": HardDrive, activity: Activity };
  const Icon = icons[icon];
  return <Icon className={className} />;
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = getLocale((await params).lang);
  const { home: copy } = await getDocsMessages(locale);
  const cloudProducts = getProductsByCategory("cloud");
  const tasks = getHomeTasks(locale, copy.tasks);
  const startPaths = ["/docs/guides", "/cloud", "/guides"] as const;

  return (
    <main className="w-full pb-24">
      <DocsHomeHero locale={locale} copy={copy} />
      <section className="mx-auto max-w-[1360px] px-6 py-12 sm:px-10 sm:py-14 lg:px-12">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-fd-foreground sm:text-3xl">{copy.startPath.heading}</h2>
          <p className="mt-3 text-sm leading-relaxed text-fd-secondary-foreground sm:text-base">{copy.startPath.description}</p>
        </div>
        <div className="mt-8 grid grid-cols-1 border-y border-fd-border md:grid-cols-3">
          {copy.startPath.steps.map((step, index) => (
            <Link
              key={step.title}
              href={withLocale(startPaths[index] ?? "/docs/guides", locale)}
              className="group border-b border-fd-border py-6 pr-6 last:border-b-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fd-primary md:border-r md:border-b-0 md:pl-6 md:first:pl-0 md:last:border-r-0"
            >
              <span className="text-sm font-semibold text-fd-primary">{index + 1}</span>
              <h3 className="mt-3 font-semibold text-fd-foreground group-hover:text-fd-primary">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fd-secondary-foreground">{step.description}</p>
              <span className="mt-4 inline-block text-sm font-medium text-fd-primary">{step.action}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div><h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">{copy.taskHeading}</h2><p className="mt-2 text-sm sm:text-base text-fd-secondary-foreground">{copy.taskDescription}</p></div>
          <Link href={withLocale("/guides", locale)} className="text-sm font-medium text-fd-primary hover:underline shrink-0">{copy.allGuides}</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
          {tasks.map((task) => <Link key={task.href} href={task.href} className="group flex items-start gap-4 py-4 px-4 -mx-4 rounded-xl hover:bg-fd-secondary transition-colors">
            <span className="font-mono text-xs text-fd-primary pt-1 shrink-0">{task.index}</span>
            <div className="min-w-0"><div className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors flex items-center gap-1.5"><span>{task.title}</span><ArrowRight className="h-3.5 w-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" /></div><p className="mt-1 text-sm text-fd-secondary-foreground leading-relaxed">{task.desc}</p></div>
          </Link>)}
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"><div><h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">{copy.cloudHeading}</h2><p className="mt-2 text-sm sm:text-base text-fd-secondary-foreground">{copy.cloudDescription}</p></div><Link href={withLocale("/cloud", locale)} className="text-sm font-medium text-fd-primary hover:underline shrink-0">{copy.cloudOverview}</Link></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {cloudProducts.map((item, idx) => <div key={item.id} className={`rounded-2xl bg-fd-secondary p-6 sm:p-7 flex flex-col justify-between gap-6 ${idx === 0 ? "lg:col-span-6" : "lg:col-span-3"}`}>
            <div><div className="flex items-center justify-between gap-2 mb-4"><ProductIcon icon={item.icon} className="h-5 w-5 text-fd-primary" /><span className="text-xs font-medium text-fd-muted-foreground">{copy.statusLabels[item.status]}</span></div><h3 className="text-xl font-bold text-fd-foreground">{item.name}</h3><p className="mt-2 text-sm text-fd-secondary-foreground leading-relaxed">{copy.serviceDescriptions[item.id as keyof typeof copy.serviceDescriptions]}</p></div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium"><Link href={withLocale(item.docsPath, locale)} className="text-fd-primary hover:underline">{copy.readGuides}</Link>{item.openApi && <><Link href={withLocale(item.openApi.apiRefPath, locale)} className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors">{copy.apiReference}</Link><a href={item.openApi.publicSpecUrl} download className="inline-flex items-center gap-1 font-mono text-xs text-fd-muted-foreground hover:text-fd-foreground transition-colors"><Download className="h-3.5 w-3.5" /><span>openapi.json</span></a></>}</div>
          </div>)}
        </div>
      </section>
      <DocsHomeFooter locale={locale} copy={copy.footer} />
    </main>
  );
}
