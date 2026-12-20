import type { Metadata } from "next"
import { setRequestLocale } from "next-intl/server"
import { getLocale } from "@workspace/langs"
import { fetchLiveBlogPosts } from "@workspace/ui/lib/content-service"
import { getServerWebCopy } from "@/i18n/copy-server"
import { BlogIndexView } from "@/features/blog/ui/blog-index-view"
import { createWebPageMetadata } from "@/lib/seo"

type BlogPageProps = { params: Promise<{ locale: string }> }

export const dynamic = "force-dynamic"

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const { copy } = await getServerWebCopy(rawLocale)
  return createWebPageMetadata({ locale: rawLocale, path: "/blog", title: copy("Blog & Engineering — VNTEZ"), description: copy("System architecture, engineering research, identity, offline-first software and product updates from VNTEZ.") })
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { locale: rawLocale } = await params
  const locale = getLocale(rawLocale)
  const { copy } = await getServerWebCopy(locale)
  setRequestLocale(locale)
  const livePosts = await fetchLiveBlogPosts()
  const posts = livePosts.filter((post) => post.status !== "draft")

  return (
    <main className="mx-auto max-w-6xl px-6 pt-10 sm:pt-14 pb-20 sm:pb-28">
      <BlogIndexView posts={posts} copy={copy} locale={locale} />
    </main>
  )
}
