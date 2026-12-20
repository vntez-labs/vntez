import { IconArrowUpRight, IconMessageCircle, IconHeart, IconEye, IconClock } from "@workspace/ui/icons"
import { formatIsoDate } from "@workspace/common"
import { getIntlLocale } from "@workspace/langs"
import type { BlogPostItem } from "@workspace/ui/lib/content-types"
import { buttonVariants } from "@workspace/ui/components/button"
import { Link } from "@/i18n/navigation"
import {
  IsometricStorageArt,
  IsometricSecurityArt,
  IsometricOfflineArt,
  IsometricSupplyChainArt,
  IsometricTelemetryArt,
  IsometricEcosystemArt,
} from "./blog-card-illustrations"
import type { WebCopy } from "@/i18n/copy"
import type { Locale } from "@workspace/langs"
import { BlogSourceLanguageNotice } from "./blog-source-language-notice"

const ART_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  storage: IsometricStorageArt,
  security: IsometricSecurityArt,
  offline: IsometricOfflineArt,
  "supply-chain": IsometricSupplyChainArt,
  telemetry: IsometricTelemetryArt,
  ecosystem: IsometricEcosystemArt,
}

function getReadingMinutes(readTime: string): number {
  return Number(/\d+/.exec(readTime)?.[0] ?? 5)
}

export function BlogIndexView({
  posts,
  copy,
  locale,
}: {
  posts: BlogPostItem[]
  copy: WebCopy
  locale: Locale
}) {
  if (posts.length === 0) {
    return (
      <div className="py-24 text-center space-y-3 bg-[#F4F4F5]/50 dark:bg-white/[0.02] rounded-3xl border border-dashed border-zinc-200 dark:border-white/[0.06] p-8">
        <p className="text-base font-bold text-zinc-800 dark:text-zinc-200">
          {copy("No published posts yet")}
        </p>
        <p className="text-xs text-muted-foreground max-w-md mx-auto">
          {copy("Technical and architecture articles will appear here after they are published from VNTEZ Console.")}
        </p>
        <Link
          href="https://vntez-console.vercel.app/blog-posts/editor"
          className={buttonVariants({ variant: "default", size: "sm", className: "font-semibold rounded-xl text-xs" })}
        >
          {copy("Write a post in Console")}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <BlogSourceLanguageNotice copy={copy} />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 lg:gap-x-12 gap-y-14 sm:gap-y-18">
        {posts.map((post) => {
          const Art = ART_MAP[post.illustrationKey || "ecosystem"] || IsometricEcosystemArt
          return (
            <article key={post.slug} className="group flex flex-col justify-between">
              <div>
                <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] w-full rounded-2xl bg-white dark:bg-[#202023] border border-zinc-200 dark:border-zinc-800 shadow-[0_2px_12px_rgba(24,24,27,0.04)] overflow-hidden block">
                  {post.thumbnailUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={post.thumbnailUrl} alt={post.title} className="size-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none" />
                  ) : <Art className="size-full object-contain p-6 sm:p-8 transition-transform duration-500 group-hover:scale-105" />}
                </Link>

                <div className="mt-4 flex items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase tracking-wider bg-zinc-100 dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300">
                    <span className="size-1.5 rounded-full" style={{ backgroundColor: post.color || "#E5484D" }} />
                    {post.category}
                  </span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono flex items-center gap-1">
                    <IconClock className="size-3 opacity-60" />
                    {copy("{minutes} min read").replace("{minutes}", String(getReadingMinutes(post.readTime)))}
                  </span>
                </div>

                <h2 className="mt-2.5 font-display text-base sm:text-lg font-bold text-zinc-900 dark:text-white group-hover:text-[#E5484D] transition-colors leading-snug line-clamp-2">
                  <Link href={`/blog/${post.slug}`} className="inline-flex items-baseline gap-1.5">
                    <span>{post.title}</span>
                    <IconArrowUpRight className="size-4 shrink-0 opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all text-[#E5484D]" />
                  </Link>
                </h2>
                <p className="mt-2 text-[13px] text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed font-sans">{post.excerpt}</p>
              </div>

              <div className="mt-6 pt-3.5 border-t border-zinc-200/60 dark:border-white/[0.06] flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="size-7 rounded-full bg-zinc-100 dark:bg-white/[0.08] flex items-center justify-center font-bold text-[11px] text-zinc-700 dark:text-zinc-300 shrink-0">
                    {post.author ? post.author.slice(0, 1).toUpperCase() : "V"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate leading-tight">{post.author}</p>
                    <p className="text-[10px] font-mono text-zinc-400 leading-tight">{formatIsoDate(post.date, getIntlLocale(locale))}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-zinc-50/80 dark:bg-white/[0.03] border border-zinc-200/70 dark:border-white/[0.06] font-mono text-[11px] shrink-0 text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400" title={copy("Views")}><IconEye className="size-3.5" />{post.viewsCount || 0}</span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className="flex items-center gap-1 text-rose-500" title={copy("Likes")}><IconHeart className="size-3.5 fill-rose-500/20" />{post.likesCount || 0}</span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span className="flex items-center gap-1 text-amber-500" title={copy("Comments")}><IconMessageCircle className="size-3.5" />{post.commentsCount || post.comments?.length || 0}</span>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
