"use client"

import React, { useEffect, useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console-shell"
import {
  Search,
  Newspaper,
  Eye,
  Heart,
  MessageSquare,
  Plus,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { CardSkeleton } from "@workspace/ui/components/skeleton"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { BlogPostItem } from "@workspace/ui/lib/content-types"
import { BlogCard } from "./components/blog-card"

export default function BlogPostsAdminPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <BlogManagementContent />
      </ConsoleShell>
    </AuthGuard>
  )
}

function BlogManagementContent() {
  const router = useRouter()
  const [posts, setPosts] = useState<BlogPostItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")

  const fetchPosts = async () => {
    setIsLoading(true)
    try {
      const data = await api.get<{ success: boolean; posts: BlogPostItem[] }>(
        "/api/blog"
      )
      if (data.success && Array.isArray(data.posts)) {
        setPosts(data.posts)
      }
    } catch (err) {
      console.error("Failed to load blog posts:", err)
      toast.error("Không thể tải danh sách bài viết")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPosts()
  }, [])

  const stats = useMemo(() => {
    let views = 0
    let likes = 0
    let comments = 0
    posts.forEach((p) => {
      views += p.viewsCount || 0
      likes += p.likesCount || 0
      comments += p.commentsCount || p.comments?.length || 0
    })
    return { views, likes, comments, total: posts.length }
  }, [posts])

  const categories = useMemo(() => {
    const set = new Set<string>()
    posts.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return Array.from(set)
  }, [posts])

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchSearch =
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.slug.toLowerCase().includes(searchTerm.toLowerCase())

      const matchCategory =
        selectedCategory === "all" || post.category === selectedCategory

      return matchSearch && matchCategory
    })
  }, [posts, searchTerm, selectedCategory])

  const handleEdit = (post: BlogPostItem) => {
    router.push(`/blog-posts/editor?slug=${encodeURIComponent(post.slug)}`)
  }

  const handleCreate = () => {
    router.push("/blog-posts/editor")
  }

  const handleDelete = async (slug: string) => {
    if (!confirm(`Bạn có chắc chắn muốn xóa bài viết [${slug}]?`)) return

    try {
      await api.delete(`/api/blog?slug=${encodeURIComponent(slug)}`)
      setPosts((prev) => prev.filter((p) => p.slug !== slug))
      toast.success(`Đã xóa bài viết [${slug}] thành công!`)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Xóa bài viết thất bại"
      toast.error(msg)
    }
  }

  return (
    <div className="w-full max-w-full min-w-0 space-y-6">
      {/* Top Action Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Newspaper className="h-5 w-5" />
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-xl font-bold text-foreground">
              Quản trị Bài viết & Blog
            </h1>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary">
              {posts.length} bài
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            size="sm"
            onClick={handleCreate}
            className="h-9 cursor-pointer gap-1.5 rounded-xl bg-primary text-xs font-semibold text-white shadow-xs hover:bg-primary-hover"
          >
            <Plus className="h-4 w-4" />
            <span>Viết bài mới</span>
          </Button>
        </div>
      </div>

      {/* Summary Stats Row - Compact & High-density */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-2xs">
          <div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Tổng bài viết
            </span>
            <div className="font-display text-xl font-bold text-foreground">
              {stats.total}
            </div>
          </div>
          <div className="shrink-0 rounded-lg bg-primary/10 p-2 text-primary">
            <Newspaper className="h-4 w-4" />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-2xs">
          <div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Tổng lượt xem
            </span>
            <div className="font-mono text-xl font-bold text-cyan-600 dark:text-cyan-400">
              {stats.views.toLocaleString()}
            </div>
          </div>
          <div className="shrink-0 rounded-lg bg-cyan-500/10 p-2 text-cyan-600 dark:text-cyan-400">
            <Eye className="h-4 w-4" />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-2xs">
          <div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Tổng lượt tim
            </span>
            <div className="font-mono text-xl font-bold text-rose-500">
              {stats.likes.toLocaleString()}
            </div>
          </div>
          <div className="shrink-0 rounded-lg bg-rose-500/10 p-2 text-rose-500">
            <Heart className="h-4 w-4" />
          </div>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border bg-card px-4 py-3 shadow-2xs">
          <div>
            <span className="text-[11px] font-medium text-muted-foreground">
              Tổng bình luận
            </span>
            <div className="font-mono text-xl font-bold text-amber-500">
              {stats.comments.toLocaleString()}
            </div>
          </div>
          <div className="shrink-0 rounded-lg bg-amber-500/10 p-2 text-amber-500">
            <MessageSquare className="h-4 w-4" />
          </div>
        </div>
      </div>

      {/* Search and Category Filter */}
      <div className="flex flex-col justify-between gap-3 pt-1 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            aria-label="Tìm kiếm"
            placeholder="Tìm theo tiêu đề, slug, tóm tắt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-xl border border-input bg-card pr-4 pl-9 text-xs text-foreground shadow-2xs transition-all focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-card p-1 shadow-2xs">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-all ${
              selectedCategory === "all"
                ? "bg-primary font-semibold text-white shadow-xs"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Tất cả ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? "bg-primary font-semibold text-white shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Posts Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card p-12 text-center shadow-xs">
          <Newspaper className="h-8 w-8 text-muted-foreground/40" />
          <p className="text-xs font-medium text-foreground">
            Không tìm thấy bài viết
          </p>
          <p className="text-xs text-muted-foreground">
            Nhấn "Viết bài mới" để soạn bài viết đầu tiên.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <BlogCard
              key={post.slug}
              post={post}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Blog Editor Modal removed in favor of dedicated full-page editor at /blog-posts/editor */}
    </div>
  )
}
