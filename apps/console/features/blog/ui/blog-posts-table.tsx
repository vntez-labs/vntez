"use client"

import { useMemo } from "react"
import { createColumnHelper, createSortedRowModel, rowSortingFeature, tableFeatures, useTable } from "@tanstack/react-table"
import { IconEdit as Edit2, IconExternalLink as ExternalLink, IconEye as Eye, IconHeart as Heart, IconMessage as MessageSquare, IconNews as Newspaper, IconTrash as Trash2 } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { DataTable, DataTableSortHeader } from "@workspace/ui/components/data-table"
import { ConsoleStatus } from "@/components/console/status/status"
import type { BlogPostItem } from "@workspace/ui/lib/content-types"
import { getPublicBlogPostUrl } from "@/lib/portal-url"

const blogTableFeatures = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel() })
const blogColumn = createColumnHelper<typeof blogTableFeatures, BlogPostItem>()

function formatUpdatedAt(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? "Chưa cập nhật"
    : date.toLocaleDateString("vi-VN", { day: "numeric", month: "short", year: "numeric" })
}

function Engagement({ post }: { post: BlogPostItem }) {
  const metrics = [
    { label: "Lượt xem", value: post.viewsCount || 0, Icon: Eye },
    { label: "Lượt thích", value: post.likesCount || 0, Icon: Heart },
    { label: "Bình luận", value: post.commentsCount || post.comments?.length || 0, Icon: MessageSquare },
  ]
  return (
    <div className="flex items-center gap-3 text-[13px] tabular-nums">
      {metrics.map(({ label, value, Icon }) => (
        <span key={label} aria-label={`${label}: ${value}`} className="inline-flex items-center gap-1.5 text-secondary-foreground" title={label}>
          <Icon aria-hidden="true" className="size-3.5" />{value.toLocaleString("vi-VN")}
        </span>
      ))}
    </div>
  )
}

export function BlogPostsTable({ posts, isLoading = false, onEdit, onDelete }: {
  posts: BlogPostItem[]
  isLoading?: boolean
  onEdit: (post: BlogPostItem) => void
  onDelete: (slug: string) => void
}) {
  const columns = useMemo(() => blogColumn.columns([
    blogColumn.accessor("title", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Bài viết" />,
      cell: ({ row }) => {
        const post = row.original
        return (
          <div className="flex min-w-[250px] items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded bg-secondary">
              {post.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={post.thumbnailUrl} alt="" className="size-full object-cover" />
              ) : <Newspaper className="size-4 text-secondary-foreground" aria-hidden="true" />}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold text-foreground">{post.title}</p>
              <p className="mt-0.5 truncate font-mono text-[13px] text-secondary-foreground">/{post.slug}</p>
            </div>
          </div>
        )
      },
    }),
    blogColumn.accessor("status", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Trạng thái" />,
      cell: ({ getValue }) => <ConsoleStatus tone={getValue() === "published" ? "success" : "neutral"}>{getValue() === "published" ? "Đã xuất bản" : "Bản nháp"}</ConsoleStatus>,
    }),
    blogColumn.accessor("category", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Danh mục" />,
      cell: ({ getValue }) => <span className="text-[13px] text-secondary-foreground">{getValue() || "Chưa phân loại"}</span>,
    }),
    blogColumn.accessor("author", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Tác giả" />,
      cell: ({ getValue }) => <span className="text-[13px] text-foreground">{getValue() || "Chưa có tác giả"}</span>,
    }),
    blogColumn.accessor("updatedAt", {
      header: ({ column }) => <DataTableSortHeader column={column} label="Cập nhật" />,
      cell: ({ row }) => <time className="whitespace-nowrap text-[13px] text-secondary-foreground tabular-nums" dateTime={row.original.updatedAt}>{formatUpdatedAt(row.original.updatedAt || row.original.date)}</time>,
    }),
    blogColumn.display({ id: "engagement", header: "Tương tác", cell: ({ row }) => <Engagement post={row.original} /> }),
    blogColumn.display({
      id: "actions",
      header: "Thao tác",
      enableSorting: false,
      cell: ({ row }) => {
        const post = row.original
        return (
          <div className="flex min-w-32 items-center justify-end gap-1">
            <a href={getPublicBlogPostUrl(post.slug)} target="_blank" rel="noreferrer" aria-label={`Xem bài viết ${post.title} trên cổng thông tin`} title="Xem bài viết trên cổng thông tin" className="inline-flex size-9 items-center justify-center rounded-md text-secondary-foreground hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"><ExternalLink className="size-4" aria-hidden="true" /></a>
            <Button type="button" variant="ghost" size="icon" aria-label={`Chỉnh sửa ${post.title}`} title="Chỉnh sửa bài viết" onClick={() => onEdit(post)} className="size-9 text-secondary-foreground"><Edit2 className="size-4" aria-hidden="true" /></Button>
            <Button type="button" variant="ghost" size="icon" aria-label={`Xóa ${post.title}`} title="Xóa bài viết" onClick={() => onDelete(post.slug)} className="size-9 text-destructive"><Trash2 className="size-4" aria-hidden="true" /></Button>
          </div>
        )
      },
    }),
  ]), [onDelete, onEdit])
  const table = useTable({ features: blogTableFeatures, columns, data: posts, getRowId: (post) => post.slug })

  return <DataTable table={table} label="Danh sách bài viết" isLoading={isLoading} emptyState={<p className="px-4 py-10 text-center text-sm text-secondary-foreground">Không tìm thấy bài viết phù hợp.</p>} tableClassName="min-w-[980px]" />
}
