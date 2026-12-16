import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import {
  canonicalizeValue,
  isDeepEqual,
  normalizeNullableString,
} from "../apps/console/lib/dirty-state"
import {
  isSafeAssetKey,
  MAX_ASSET_FILE_BYTES,
  sanitizeEntityId,
  validateImageUploadFile,
} from "../apps/console/lib/asset-validation"
import { isImeComposing } from "../apps/console/lib/keyboard-utils"

const ROOT = resolve(import.meta.dir, "..")

describe("Shared dirty-state canonicalization", () => {
  test("treats objects with different key ordering as equal", () => {
    const a = { z: 1, a: { c: true, b: "hello" } }
    const b = { a: { b: "hello", c: true }, z: 1 }
    expect(isDeepEqual(a, b)).toBe(true)
  })

  test("ignores undefined object keys and normalizes Sets regardless of insertion order", () => {
    const a = { perms: new Set(["users:read", "apps:write"]), extra: undefined }
    const b = { perms: new Set(["apps:write", "users:read"]) }
    expect(isDeepEqual(a, b)).toBe(true)
  })

  test("detects real edits and returns clean when reverted", () => {
    const snapshot = { name: "AniVFX", status: "active" }
    const edited = { name: "AniVFX Pro", status: "active" }
    const reverted = { name: "AniVFX", status: "active" }
    expect(isDeepEqual(snapshot, edited)).toBe(false)
    expect(isDeepEqual(snapshot, reverted)).toBe(true)
  })

  test("normalizes nullable strings consistently", () => {
    expect(normalizeNullableString("")).toBeNull()
    expect(normalizeNullableString("   ")).toBeNull()
    expect(normalizeNullableString(undefined)).toBeNull()
    expect(normalizeNullableString("  https://vntez.net  ")).toBe("https://vntez.net")
  })

  test("canonicalizeValue handles nested arrays and nulls", () => {
    expect(canonicalizeValue([{ b: 2, a: 1 }, undefined])).toEqual([
      { a: 1, b: 2 },
      null,
    ])
  })
})

describe("Asset upload validation & R2 safety", () => {
  test("accepts valid image MIME types within size limit", () => {
    expect(
      validateImageUploadFile({ type: "image/png", size: 1024, name: "logo.png" })
    ).toEqual({ valid: true })
    expect(
      validateImageUploadFile({ type: "image/webp", size: 500_000, name: "icon.webp" })
    ).toEqual({ valid: true })
  })

  test("rejects SVG, HTML, empty, and oversized files", () => {
    expect(
      validateImageUploadFile({ type: "image/svg+xml", size: 100, name: "xss.svg" }).valid
    ).toBe(false)
    expect(
      validateImageUploadFile({ type: "text/html", size: 100, name: "bad.html" }).valid
    ).toBe(false)
    expect(
      validateImageUploadFile({ type: "image/png", size: 0, name: "empty.png" }).valid
    ).toBe(false)
    expect(
      validateImageUploadFile({
        type: "image/png",
        size: MAX_ASSET_FILE_BYTES + 1,
        name: "huge.png",
      }).valid
    ).toBe(false)
  })

  test("sanitizes entity IDs and blocks R2 path traversal", () => {
    expect(sanitizeEntityId("../../etc/passwd")).toBe("etc-passwd")
    expect(sanitizeEntityId("  AniVFX_01 ")).toBe("anivfx_01")
    expect(sanitizeEntityId("")).toBe("general")

    expect(isSafeAssetKey("avatars/apps/anivfx/123_logo.png")).toBe(true)
    expect(isSafeAssetKey("avatars/../apps.json")).toBe(false)
    expect(isSafeAssetKey("private/apps-meta.enc.json")).toBe(false)
    expect(isSafeAssetKey("apps.json")).toBe(false)
  })
})

describe("Keyboard & IME guards", () => {
  test("detects active IME composition via isComposing or keyCode 229", () => {
    expect(isImeComposing({ isComposing: true, keyCode: 13 })).toBe(true)
    expect(isImeComposing({ isComposing: false, keyCode: 229 })).toBe(true)
    expect(isImeComposing({ isComposing: false, keyCode: 13 })).toBe(false)
  })
})

describe("API & schema contract regression guards", () => {
  test("apps deletion uses /api/apps/[id] rather than non-existent /api/apps?id=", () => {
    const appsPage = readFileSync(resolve(ROOT, "apps/console/app/apps/page.tsx"), "utf8")
    const generalTab = readFileSync(
      resolve(ROOT, "apps/console/app/apps/[id]/components/tabs/general-tab.tsx"),
      "utf8"
    )
    expect(appsPage).not.toContain("/api/apps?id=")
    expect(generalTab).not.toContain("/api/apps?id=")
  })

  test("apps editor uses valid illustrationKey enum values and PUT /api/apps/[id]", () => {
    const editorPage = readFileSync(resolve(ROOT, "apps/console/app/apps/editor/page.tsx"), "utf8")
    const editorFields = readFileSync(
      resolve(ROOT, "apps/console/app/apps/editor/components/apps-editor-fields.tsx"),
      "utf8"
    )
    expect(editorPage).not.toContain('api.put("/api/apps"')
    expect(editorFields).not.toContain('value: "pos"')
    expect(editorFields).not.toContain('value: "wms"')
  })

  test("apps public storage persists app_type and exposes deleteAppDatabase", () => {
    const storage = readFileSync(
      resolve(ROOT, "apps/console/lib/apps-public-storage.ts"),
      "utf8"
    )
    expect(storage).toContain("app_type:")
    expect(storage).toContain("export async function deleteAppDatabase")
  })
})
