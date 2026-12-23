import type { Metadata } from "next";
import { getDocsMessages } from "@workspace/langs/docs";
import { SdkLanding } from "@/features/home/ui/SdkLanding";
import { getLocale } from "@/lib/i18n";
import { createDocsPageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = getLocale((await params).lang);
  const { sdkPage } = (await getDocsMessages(locale)).home;
  return createDocsPageMetadata({ title: sdkPage.title, description: sdkPage.description, lang: locale, path: `/${locale}/sdk` });
}

export default async function SdkPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = getLocale((await params).lang);
  const { sdkPage } = (await getDocsMessages(locale)).home;
  return <SdkLanding locale={locale} copy={sdkPage} />;
}
