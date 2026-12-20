export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
])

export const MAX_ASSET_FILE_BYTES = 5 * 1024 * 1024 // 5 MB

export function validateImageUploadFile(file: {
  type: string
  size: number
  name: string
}): { valid: true } | { valid: false; error: string } {
  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type "${file.type || "unknown"}". Allowed: PNG, JPEG, WebP, GIF, AVIF.`,
    }
  }
  if (file.size <= 0) {
    return { valid: false, error: "File is empty." }
  }
  if (file.size > MAX_ASSET_FILE_BYTES) {
    return {
      valid: false,
      error: `File exceeds the 5 MB size limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`,
    }
  }
  return { valid: true }
}

export function sanitizeEntityId(raw: string | null | undefined): string {
  const cleaned = (raw || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
  return cleaned || "general"
}

export function isSafeAssetKey(key: string): boolean {
  if (!key || key.includes("..") || key.includes("\\")) return false
  return /^(avatars|thumbnails|uploads)\/[a-zA-Z0-9/_.-]+$/.test(key)
}
