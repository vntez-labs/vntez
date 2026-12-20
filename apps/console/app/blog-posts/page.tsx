"use client"


import { Input } from "@workspace/ui/components/input"
import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"
import { IconLayoutGrid as LayoutGrid, IconList as List, IconPlus as Plus, IconSearch as Search } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { CardSkeleton, TableSkeleton } from "@workspace/ui/components/skeleton"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { BlogPostItem } from "@workspace/ui/lib/content-types"
import { BlogCard } from "../../features/blog/ui/blog-card"
import { BlogPostsTable } from "../../features/blog/ui/blog-posts-table"
import { BlogDeleteDialog } from "../../features/blog/ui/blog-delete-dialog"
import { queryKeys } from "@/lib/query-keys"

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
  const queryClient = useQueryClient()
  const postsQuery = useQuery({
    queryKey: queryKeys.blog.list,
    queryFn: async ({ signal }) => {
      const response = await api.get<{ success: boolean; posts: BlogPostItem[] }>("/api/blog", { signal })
      if (!response.success || !Array.isArray(response.posts)) throw new Error("Blog response was invalid")
      return response.posts
    },
  })
  const posts = postsQuery.data ?? []
  const isLoading = postsQuery.isLoading
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [viewMode, setViewMode] = useState<"table" | "cards">("table")
  const [pendingDeleteSlug, setPendingDeleteSlug] = useState<string | null>(
    null
  )
  const deletePost = useMutation({
    mutationFn: (slug: string) => api.delete(`/api/blog?slug=${encodeURIComponent(slug)}`),
    onSuccess: async (_result, slug) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.blog.list })
      toast.success(`Đã xóa bài viết [${slug}]`)
      setPendingDeleteSlug(null)
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Xóa bài viết thất bại"),
  })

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
    const q = searchTerm.toLowerCase()
    return posts.filter((post) => {
      const matchSearch =
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.slug.toLowerCase().includes(q)
      const matchCategory =
        selectedCategory === "all" || post.category === selectedCategory
      return matchSearch && matchCategory
    })
  }, [posts, searchTerm, selectedCategory])

  const handleConfirmDelete = () => {
    if (!pendingDeleteSlug) return
    deletePost.mutate(pendingDeleteSlug)
  }

  return (
    <div className="w-full min-w-0 space-y-5">
      <ConsolePageHeader
        title="Quản trị Bài viết & Blog"
        badge={
          <span className="font-mono text-[13px] text-secondary-foreground">{posts.length} bài</span>
        }
        actions={
          <Button
            size="sm"
            onClick={() => router.push("/blog-posts/editor")}
            className="h-8 cursor-pointer gap-1.5 text-xs"
          >
            <Plus className="size-3.5" />
            <span>Viết bài mới</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-x-6 gap-y-5 py-2 sm:grid-cols-4">
        {[
          { label: "Tổng bài viết", value: stats.total },
          { label: "Tổng lượt xem", value: stats.views },
          { label: "Tổng lượt tim", value: stats.likes },
          { label: "Tổng bình luận", value: stats.comments },
        ].map((item) => (
          <div key={item.label} className="px-4 py-3.5">
            <p className="text-[13px] text-secondary-foreground">{item.label}</p>
            <p className="mt-1 font-display text-xl font-semibold leading-none tracking-tight text-foreground tabular-nums">
              {item.value.toLocaleString("vi-VN")}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            aria-label="Tìm kiếm"
            placeholder="Tìm theo tiêu đề, slug, tóm tắt..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-background pr-3 pl-8.5 text-[13px] text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-secondary p-0.5">
          <button
            type="button"
            aria-pressed={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium ${
              selectedCategory === "all"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Tất cả ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={selectedCategory === cat}
              onClick={() => setSelectedCategory(cat)}
              className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium ${
                selectedCategory === cat
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 rounded-lg border border-border bg-secondary p-0.5">
          <button
            type="button"
            aria-label="Hiển thị dạng bảng"
            aria-pressed={viewMode === "table"}
            title="Hiển thị dạng bảng"
            onClick={() => setViewMode("table")}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-secondary-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground"
          >
            <List className="size-4" aria-hidden="true" />
            <span className="hidden lg:inline">Danh sách</span>
          </button>
          <button
            type="button"
            aria-label="Hiển thị dạng thẻ"
            aria-pressed={viewMode === "cards"}
            title="Hiển thị dạng thẻ"
            onClick={() => setViewMode("cards")}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium text-secondary-foreground hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground"
          >
            <LayoutGrid className="size-4" aria-hidden="true" />
            <span className="hidden lg:inline">Thẻ</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        viewMode === "table" ? (
          <div className="console-panel p-4">
            <TableSkeleton rows={5} columns={7} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => <CardSkeleton key={idx} />)}
          </div>
        )
      ) : postsQuery.isError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 py-8 text-sm text-destructive">
          <span>Không thể tải danh sách bài viết: {postsQuery.error.message}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => postsQuery.refetch()}>Thử lại</Button>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="console-panel p-12 text-center">
          <p className="text-sm font-medium text-foreground">
            {posts.length ? "Không tìm thấy bài viết phù hợp" : "Chưa có bài viết"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {posts.length
              ? "Thay đổi từ khóa hoặc danh mục để tìm bài viết."
              : "Chọn “Viết bài mới” để bắt đầu soạn thảo."}
          </p>
        </div>
      ) : viewMode === "table" ? (
        <BlogPostsTable
          posts={filteredPosts}
          onEdit={(post) =>
            router.push(`/blog-posts/editor?slug=${encodeURIComponent(post.slug)}`)
          }
          onDelete={setPendingDeleteSlug}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPosts.map((post) => (
            <BlogCard
              key={post.slug}
              post={post}
              onEdit={(p) =>
                router.push(
                  `/blog-posts/editor?slug=${encodeURIComponent(p.slug)}`
                )
              }
              onDelete={(slug) => setPendingDeleteSlug(slug)}
            />
          ))}
        </div>
      )}

      <BlogDeleteDialog
        slug={pendingDeleteSlug}
        isDeleting={deletePost.isPending}
        onCancel={() => setPendingDeleteSlug(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
