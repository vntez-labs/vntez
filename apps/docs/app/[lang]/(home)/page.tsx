import Link from "next/link";
import { IconActivity as Activity, IconArrowRight as ArrowRight, IconBook as BookOpen, IconDownload as Download, IconGitBranch as GitBranch, IconServer as HardDrive, IconKeyboard as Keyboard, IconShield as Shield, IconBuildingStore as Store } from "@workspace/ui/icons"
import { getDocsMessages } from "@workspace/langs/docs";
import { QuickstartShowcase } from "@/features/home/ui/QuickstartShowcase";
import { DocsHomeHero } from "@/features/home/ui/DocsHomeHero";
import { DocsHomeFooter } from "@/features/home/ui/DocsHomeFooter";
import { getHomeTasks } from "@/features/home/ui/home-tasks";
import { getLocale, withLocale } from "@/lib/i18n";
import { getProductsByCategory, type ProductRegistryItem } from "@/lib/registry/products";

function ProductIcon({ icon, className }: { icon: ProductRegistryItem["icon"]; className?: string }) {
  const icons = { shield: Shield, "hard-drive": HardDrive, activity: Activity, store: Store, keyboard: Keyboard, "book-open": BookOpen, "git-branch": GitBranch };
  const Icon = icons[icon];
  return <Icon className={className} />;
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = getLocale((await params).lang);
  const { home: copy } = await getDocsMessages(locale);
  const cloudProducts = getProductsByCategory("cloud");
  const appProducts = getProductsByCategory("product");
  const tasks = getHomeTasks(locale, copy.tasks);

  return (
    <main className="w-full pb-24">
      <DocsHomeHero locale={locale} copy={copy} />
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
      <section className="w-full bg-fd-secondary/60 py-14 sm:py-16 my-4">
        <div className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-5"><h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">{copy.integrateHeading}</h2><p className="text-sm sm:text-base text-fd-secondary-foreground leading-relaxed">{copy.integrateDescription}</p><div className="flex flex-wrap items-center gap-5 pt-2 text-sm font-medium"><Link href={withLocale("/docs/cloud/vntez-iam/quickstart", locale)} className="text-fd-primary hover:underline">{copy.quickstart}</Link><Link href={withLocale("/api-reference/oauth/exchangeAuthorizationCode", locale)} className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors">{copy.playground}</Link></div></div>
          <div className="lg:col-span-7 min-w-0"><QuickstartShowcase /></div>
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10"><div><h2 className="text-2xl sm:text-3xl font-bold text-fd-foreground">{copy.cloudHeading}</h2><p className="mt-2 text-sm sm:text-base text-fd-secondary-foreground">{copy.cloudDescription}</p></div><Link href={withLocale("/cloud", locale)} className="text-sm font-medium text-fd-primary hover:underline shrink-0">{copy.cloudOverview}</Link></div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {cloudProducts.map((item, idx) => <div key={item.id} className={`rounded-2xl bg-fd-secondary p-6 sm:p-7 flex flex-col justify-between gap-6 ${idx === 0 ? "lg:col-span-6" : "lg:col-span-3"}`}>
            <div><div className="flex items-center justify-between gap-2 mb-4"><ProductIcon icon={item.icon} className="h-5 w-5 text-fd-primary" /><span className="text-xs font-medium text-fd-muted-foreground">{copy.statusLabels[item.status]}</span></div><h3 className="text-xl font-bold text-fd-foreground">{item.name}</h3><p className="mt-2 text-sm text-fd-secondary-foreground leading-relaxed">{copy.productDescriptions[item.id as keyof typeof copy.productDescriptions]}</p></div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium"><Link href={withLocale(item.docsPath, locale)} className="text-fd-primary hover:underline">{copy.readGuides}</Link>{item.openApi && <><Link href={withLocale(item.openApi.apiRefPath, locale)} className="text-fd-secondary-foreground hover:text-fd-foreground transition-colors">{copy.apiReference}</Link><a href={item.openApi.publicSpecUrl} download className="inline-flex items-center gap-1 font-mono text-xs text-fd-muted-foreground hover:text-fd-foreground transition-colors"><Download className="h-3.5 w-3.5" /><span>openapi.json</span></a></>}</div>
          </div>)}
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6"><div><h2 className="text-2xl font-bold text-fd-foreground">{copy.productsHeading}</h2><p className="mt-1.5 text-sm text-fd-secondary-foreground">{copy.productsDescription}</p></div><Link href={withLocale("/products", locale)} className="text-sm font-medium text-fd-primary hover:underline shrink-0">{copy.allProducts}</Link></div>
        <div className="divide-y divide-fd-border">{appProducts.map((prod) => <Link key={prod.id} href={withLocale(prod.docsPath, locale)} className="group py-4 px-3 -mx-3 rounded-xl hover:bg-fd-secondary/60 flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"><div className="flex items-center gap-3 min-w-0"><ProductIcon icon={prod.icon} className="h-4 w-4 text-fd-muted-foreground group-hover:text-fd-primary shrink-0 transition-colors" /><span className="font-semibold text-fd-foreground group-hover:text-fd-primary transition-colors">{prod.name}</span><span className="text-xs text-fd-muted-foreground">· {copy.statusLabels[prod.status]}</span></div><p className="text-sm text-fd-secondary-foreground sm:text-right">{copy.productDescriptions[prod.id as keyof typeof copy.productDescriptions]}</p></Link>)}</div>
      </section>
      <DocsHomeFooter locale={locale} copy={copy.footer} />
    </main>
  );
}
