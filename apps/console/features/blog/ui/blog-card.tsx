"use client"

import React from "react"
import { IconEdit as Edit2, IconTrash as Trash2, IconExternalLink as ExternalLink, IconEye as Eye, IconHeart as Heart, IconMessage as MessageSquare, IconNews as Newspaper } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import type { BlogPostItem } from "@workspace/ui/lib/content-types"
import { getPublicBlogPostUrl } from "@/lib/portal-url"

interface BlogCardProps {
  post: BlogPostItem
  onEdit: (post: BlogPostItem) => void
  onDelete: (slug: string) => void
}

export function BlogCard({ post, onEdit, onDelete }: BlogCardProps) {
  return (
    <div className="console-interactive-card flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:shadow-md">
      <div className="space-y-3.5">
        {/* Thumbnail Frame with embedded Badges */}
        <div className="group relative aspect-video w-full overflow-hidden rounded-xl border border-border/40 bg-muted shadow-2xs">
          {post.thumbnailUrl ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={post.thumbnailUrl}
                alt={post.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {/* Soft overlay gradient for optimal badge contrast */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/30" />
            </>
          ) : (
            <div
              className="relative flex h-full w-full items-center justify-center text-white shadow-2xs"
              style={{ backgroundColor: post.color || "#E5484D" }}
            >
              <Newspaper className="h-10 w-10" />
              <div className="pointer-events-none absolute inset-0 bg-black/20" />
            </div>
          )}

          {/* Badges embedded directly inside thumbnail */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-10 flex items-center justify-between gap-2">
            {post.category ? (
              <span className="inline-flex items-center gap-1.5 rounded-md border border-white/30 bg-black/75 px-2.5 py-1 text-xs font-semibold text-white shadow-xs backdrop-blur-md">
                <span
                  className="size-1.5 rounded-full"
                  style={{ backgroundColor: post.color || "#E5484D" }}
                />
                {post.category}
              </span>
            ) : (
              <span />
            )}

            <span
              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold shadow-xs backdrop-blur-md ${
                post.status === "published"
                  ? "border border-emerald-400/30 bg-emerald-600/90 text-white"
                  : "border border-white/20 bg-black/60 text-zinc-300"
              }`}
            >
              {post.status === "published" ? "Xuất bản" : "Bản nháp"}
            </span>
          </div>
        </div>

        {/* Title & Excerpt */}
        <div>
          <h3 className="line-clamp-2 font-display text-sm font-bold text-foreground">
            {post.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-secondary-foreground">
            {post.excerpt}
          </p>
        </div>

        {/* Author & Date */}
        <div className="flex items-center gap-2 text-[13px] text-secondary-foreground">
          <span>{post.author}</span>
          <span>•</span>
          <span>{post.date}</span>
        </div>
      </div>

      {/* Footer: Live Stats & Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs">
        {/* Real counts: Views, Likes, Comments */}
        <div className="flex items-center gap-3 font-mono text-[13px] text-secondary-foreground tabular-nums">
          <span className="flex items-center gap-1" title="Lượt xem">
            <Eye className="h-3 w-3 text-cyan-600 dark:text-cyan-400" />
            <span>{post.viewsCount || 0}</span>
          </span>
          <span className="flex items-center gap-1" title="Lượt tim">
            <Heart className="h-3 w-3 text-rose-500" />
            <span>{post.likesCount || 0}</span>
          </span>
          <span className="flex items-center gap-1" title="Bình luận">
            <MessageSquare className="h-3 w-3 text-amber-500" />
            <span>{post.commentsCount || post.comments?.length || 0}</span>
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <a
            href={getPublicBlogPostUrl(post.slug)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Xem bài viết ${post.title} trên cổng thông tin`}
            className="flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-muted hover:text-foreground"
            title="Xem bài viết trên Web Portal"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(post)}
            className="size-9 rounded-md p-0 text-secondary-foreground hover:bg-muted hover:text-foreground"
            title="Sửa bài viết"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(post.slug)}
            className="size-9 rounded-md p-0 text-destructive hover:bg-destructive/10"
            title="Xóa bài viết"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
