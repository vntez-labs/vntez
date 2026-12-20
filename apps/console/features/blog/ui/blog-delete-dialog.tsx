"use client"

import { Button } from "@workspace/ui/components/button"

export function BlogDeleteDialog({
  slug,
  isDeleting,
  onCancel,
  onConfirm,
}: {
  slug: string | null
  isDeleting: boolean
  onCancel: () => void
  onConfirm: () => void
}) {
  if (!slug) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-post-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-border bg-popover p-6 text-popover-foreground shadow-xl">
        <h2 id="delete-post-title" className="text-base font-semibold text-foreground">
          Xóa bài viết
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          Bạn có chắc chắn muốn xóa bài viết{" "}
          <span className="font-mono font-semibold text-foreground">{slug}</span>?
          Hành động này không thể hoàn tác.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isDeleting}
            onClick={onCancel}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            {isDeleting ? "Đang xóa..." : "Xóa"}
          </Button>
        </div>
      </div>
    </div>
  )
}
