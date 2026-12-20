"use client"

import React from "react"
import { IconUpload as Upload, IconX as X, IconClock as Clock } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import type { BlogPostItem } from "@workspace/ui/lib/content-types"

const BLOG_STATUS_OPTIONS = [
  { value: "published", label: "Xuất bản Công khai" },
  { value: "draft", label: "Bản nháp nội bộ" },
]

const AUTHOR_OPTIONS = [
  { value: "Core Engineering Team", label: "Core Engineering Team", description: "Đội ngũ Kỹ thuật Cốt lõi" },
  { value: "Product & Architecture", label: "Product & Architecture", description: "Sản phẩm & Kiến trúc Hệ thống" },
  { value: "Infrastructure & DevOps", label: "Infrastructure & DevOps", description: "Hạ tầng Cloud & Vận hành" },
  { value: "Security & IAM Team", label: "Security & IAM Team", description: "Bảo mật & Định danh Phân quyền" },
  { value: "Founders & Leadership", label: "Founders & Leadership", description: "Ban Sáng lập & Định hướng" },
  { value: "Developer Relations", label: "Developer Relations", description: "Cộng đồng Lập trình viên" },
  { value: "Data & AI Research", label: "Data & AI Research", description: "Nghiên cứu Dữ liệu & AI" },
]

interface PaperBlogMetaProps {
  title: string
  setTitle: (val: string) => void
  slug: string
  setSlug: (val: string) => void
  excerpt: string
  setExcerpt: (val: string) => void
  category: string
  setCategory: (val: string) => void
  author: string
  setAuthor: (val: string) => void
  readTime: string
  setReadTime: (val: string) => void
  status: "published" | "draft"
  setStatus: (val: "published" | "draft") => void
  illustrationKey: BlogPostItem["illustrationKey"]
  setIllustrationKey: (val: BlogPostItem["illustrationKey"]) => void
  thumbnailUrl: string
  setThumbnailUrl: (val: string) => void
  isUploading: boolean
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void
  isEdit: boolean
}

export function PaperBlogMeta({
  title,
  setTitle,
  slug,
  setSlug,
  excerpt,
  setExcerpt,
  category,
  setCategory,
  author,
  setAuthor,
  readTime,
  status,
  setStatus,
  thumbnailUrl,
  setThumbnailUrl,
  isUploading,
  onFileUpload,
  isEdit,
}: PaperBlogMetaProps) {
  return (
    <div className="space-y-4 border-b border-border pb-4">
      <input
        data-borderless-input
        type="text"
        placeholder="Tiêu đề bài viết..."
        value={title}
        spellCheck={false}
        onChange={(e) => {
          setTitle(e.target.value)
          if (!isEdit) {
            const autoSlug = e.target.value
              .toLowerCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/đ/g, "d")
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "")
            setSlug(autoSlug)
          }
        }}
        className="w-full border-0 bg-transparent font-display text-xl font-bold tracking-tight text-foreground outline-none placeholder:text-muted-foreground sm:text-2xl"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-muted-foreground">Slug</label>
          <Input
            type="text"
            placeholder="duong-dan-bai-viet"
            value={slug}
            disabled={isEdit}
            onChange={(e) => setSlug(e.target.value)}
            className="h-8 font-mono text-xs"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-muted-foreground">Danh mục</label>
          <Input
            type="text"
            placeholder="Kiến trúc hệ thống..."
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-8 text-xs"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-muted-foreground">Tác giả</label>
          <CustomSelect
            value={author || "Core Engineering Team"}
            onChange={setAuthor}
            options={AUTHOR_OPTIONS}
            variant="outline"
            size="sm"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-muted-foreground">Trạng thái</label>
          <CustomSelect
            value={status}
            onChange={(val) => setStatus(val as "published" | "draft")}
            options={BLOG_STATUS_OPTIONS}
            variant="outline"
            size="sm"
          />
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-muted-foreground">Thời lượng</label>
          <div className="flex h-8 items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5 text-primary" />
            <span className="font-mono font-medium text-foreground">{readTime || "1 phút đọc"}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="space-y-1 lg:col-span-7">
          <label className="block text-xs font-medium text-muted-foreground">Tóm tắt (Excerpt)</label>
          <AutoResizeTextarea
            minRows={1}
            placeholder="Tóm tắt ngắn gọn luận điểm chính..."
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs leading-relaxed text-foreground outline-none focus:border-primary"
          />
        </div>

        <div className="space-y-1 lg:col-span-5">
          <label className="block text-xs font-medium text-muted-foreground">Ảnh bìa Thumbnail</label>
          <div className="flex items-center gap-2">
            <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-secondary px-2.5 text-xs font-medium text-foreground hover:bg-accent">
              <Upload className="size-3.5 text-primary" />
              <span>{isUploading ? "Đang tải..." : "Tải ảnh"}</span>
              <input
                type="file"
                accept="image/*"
                onChange={onFileUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
            <div className="relative min-w-0 flex-1">
              <Input
                type="text"
                placeholder="URL ảnh bìa..."
                value={thumbnailUrl}
                onChange={(e) => setThumbnailUrl(e.target.value)}
                className="h-8 pr-7 font-mono text-xs"
              />
              {thumbnailUrl && (
                <button
                  type="button"
                  onClick={() => setThumbnailUrl("")}
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer p-0.5 text-muted-foreground hover:text-destructive"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
