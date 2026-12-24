import { NextResponse } from "next/server"
import { verifyAdminSession, verifyAppAccess, verifyConsoleSession } from "@/lib/admin-guard"
import { uploadAssetFile } from "@/features/storage/server/storage-content"
import { deleteR2AssetByUrl } from "@/features/storage/server/r2-gc"
import {
  sanitizeEntityId,
  validateImageUploadFile,
} from "@/features/apps/model/asset-validation"

export async function POST(req: Request) {
  const auth = await verifyConsoleSession()
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const formData = await req.formData()
    const file = formData.get("file") as File | null
    const appId = formData.get("appId") as string | null

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (appId && !auth.isAdmin) {
      const appAccess = await verifyAppAccess(appId)
      if (!appAccess.authorized && appAccess.status !== 404) {
        return NextResponse.json({ error: appAccess.error }, { status: appAccess.status })
      }
    }

    const validation = validateImageUploadFile(file)
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 })
    }

    const safeEntityId = sanitizeEntityId(appId)
    const publicUrl = await uploadAssetFile("avatars", file, safeEntityId)
    if (!publicUrl) {
      return NextResponse.json(
        { error: "Failed to upload asset to R2 bucket" },
        { status: 500 }
      )
    }

    return NextResponse.json({ success: true, url: publicUrl })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Upload failed"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(req: Request) {
  const auth = await verifyAdminSession()
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const { searchParams } = new URL(req.url)
    const targetUrl = searchParams.get("url")
    if (!targetUrl) {
      return NextResponse.json({ error: "Missing url parameter" }, { status: 400 })
    }

    const success = await deleteR2AssetByUrl(targetUrl)
    return NextResponse.json({ success })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete asset"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
