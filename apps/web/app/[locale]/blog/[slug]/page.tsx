import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IconArrowLeft, IconCalendar, IconUser, IconClock } from "@workspace/ui/icons"
import { formatIsoDate } from "@workspace/common"
import { getLocale } from "@workspace/langs"
import { Link } from "@/i18n/navigation"
import { getServerWebCopy } from "@/i18n/copy-server"
import { fetchLiveBlogPostBySlug } from "@workspace/ui/lib/content-service";
import { BlogInteractions } from "../../../../features/blog/ui/post/blog-interactions";
import { BlogCommentsSection } from "../../../../features/blog/ui/post/blog-comments-section";
import { BlogMarkdownReader } from "../../../../features/blog/ui/post/blog-markdown-reader";
import { BlogSourceLanguageNotice } from "@/features/blog/ui/blog-source-language-notice";
import { createWebPageMetadata } from "@/lib/seo";

interface BlogPostPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = getLocale(rawLocale);
  const { copy } = await getServerWebCopy(locale);
  const post = await fetchLiveBlogPostBySlug(slug);
  if (!post) {
    return createWebPageMetadata({ locale, path: `/blog/${encodeURIComponent(slug)}`, title: copy("Blog post not found — VNTEZ"), description: copy("This blog post is not available.") });
  }

  const title = `${post.title} — vntez Engineering Blog`;
  const description = post.excerpt;
  return createWebPageMetadata({ locale, path: `/blog/${encodeURIComponent(slug)}`, title, description, type: "article", imageUrl: post.thumbnailUrl ?? undefined });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = getLocale(rawLocale);
  const { copy } = await getServerWebCopy(locale);
  const post = await fetchLiveBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.updatedAt || post.date,
    author: {
      "@type": "Person",
      name: post.author,
    },
    publisher: {
      "@type": "Organization",
      name: "VNTEZ LABS",
      logo: {
        "@type": "ImageObject",
        url: "https://vntez.net/logo.png",
      },
    },
    image: post.thumbnailUrl || "https://vntez.net/logo.png",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://vntez.net/${locale}/blog/${slug}`,
    },
  };

  return (
    <article className="mx-auto max-w-4xl px-6 pt-8 sm:pt-12 pb-20 sm:pb-28">
      {/* Structured Data for SEO / Rich Snippets */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Back button */}
      <div className="mb-6">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors"
        >
          <IconArrowLeft className="size-4" />
          <span>{copy("Back to Blog")}</span>
        </Link>
      </div>

      {/* Article Header */}
      <header className="space-y-4 pb-6 border-b border-zinc-200/80 dark:border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-mono font-semibold uppercase tracking-wider bg-[#FAFAFA] dark:bg-[#27272A] border border-zinc-200/70 text-zinc-700 dark:text-zinc-300 shadow-2xs"
          >
            <span className="size-2 rounded-full" style={{ backgroundColor: post.color || "#E5484D" }} />
            {post.category}
          </span>
          <span className="text-xs text-zinc-400 font-mono flex items-center gap-1">
            <IconClock className="size-3.5" />
            <span>{copy("{minutes} min read").replace("{minutes}", String(Number(/\d+/.exec(post.readTime)?.[0] ?? 5)))}</span>
          </span>
        </div>

        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white leading-tight">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 font-sans pt-1">
          <div className="flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
            <IconUser className="size-4 opacity-60" />
            <span>{post.author}</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1.5 font-mono">
            <IconCalendar className="size-4 opacity-60" />
            <span>{formatIsoDate(post.date, locale)}</span>
          </div>
        </div>
      </header>

      <div className="mt-6">
        <BlogSourceLanguageNotice copy={copy} />
      </div>

      {/* Banner / Thumbnail if present */}
      {post.thumbnailUrl && (
        <div className="my-8 max-h-[500px] w-full rounded-2xl overflow-hidden bg-white dark:bg-[#202023] border border-zinc-200 dark:border-white/[0.08] shadow-[0_2px_12px_rgba(24,24,27,0.04)] flex items-center justify-center p-2 sm:p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={post.thumbnailUrl}
            alt={post.title}
            className="max-h-[480px] w-auto max-w-full object-contain rounded-xl shadow-xs"
          />
        </div>
      )}

      {/* Article Body: Markdown Reader */}
      <div className="py-6">
        <BlogMarkdownReader content={post.content} />
      </div>

      {/* Interactive Actions (Likes, Views, Share) */}
      <BlogInteractions
        slug={post.slug}
        initialLikes={post.likesCount || 0}
        initialViews={post.viewsCount || 0}
      />

      {/* Discussion & Comments */}
      <BlogCommentsSection slug={post.slug} initialComments={post.comments || []} />
    </article>
  );
}
