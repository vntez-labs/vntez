import { NextResponse } from "next/server"
import { z } from "zod"
import { verifyAdminSession } from "@/lib/admin-guard"
import {
  getFullAppWorkspace,
  saveFullAppWorkspace,
} from "@/lib/apps-storage-service"
import { deleteAppDatabase, saveAppsSnapshot } from "@/lib/apps-public-storage"
import { getStoredApps } from "@/lib/storage-content"
import { deleteR2AssetByUrl } from "@/lib/r2-gc"
import { recordAuditLog } from "@/lib/audit-log"
import type { AppItem } from "@workspace/ui/lib/content-types"

interface RouteParams {
  params: Promise<{ id: string }>
}

const updateAppSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  url: z.string().nullable().optional(),
  ctaLink: z.string().optional(),
  avatarUrl: z.string().nullable().optional(),
  color: z.string().optional(),
  platforms: z.array(z.string()).optional(),
  illustrationKey: z
    .enum([
      "storage",
      "security",
      "offline",
      "supply-chain",
      "telemetry",
      "ecosystem",
      "iam",
      "sdk",
    ])
    .optional(),
  status: z.enum(["active", "draft"]).optional(),
  releaseDate: z.string().optional(),
  clientId: z.string().optional(),
  redirectUris: z.array(z.string()).optional(),
  isInternal: z.boolean().optional(),
  roles: z.array(z.any()).optional(),
  resources: z.array(z.string()).optional(),
  rolePermissions: z.record(z.string(), z.array(z.string())).optional(),
  docsPages: z.array(z.any()).optional(),
  legalDocuments: z.array(z.any()).optional(),
  remoteConfig: z.record(z.string(), z.unknown()).optional(),
})

export async function GET(_req: Request, { params }: RouteParams) {
  const auth = await verifyAdminSession()
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Missing application ID" }, { status: 400 })
  }

  const app = await getFullAppWorkspace(id)
  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, app })
}

export async function PUT(req: Request, { params }: RouteParams) {
  const auth = await verifyAdminSession()
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Missing application ID" }, { status: 400 })
  }

  try {
    const rawBody = await req.json()
    const parsed = updateAppSchema.safeParse(rawBody)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid payload" },
        { status: 400 }
      )
    }

    const body = parsed.data
    const current = await getFullAppWorkspace(id)
    if (!current) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 })
    }

    const updated: AppItem = {
      ...current,
      ...body,
      id,
      updatedAt: new Date().toISOString(),
    }

    const saved = await saveFullAppWorkspace(updated)
    if (!saved) throw new Error("Failed to save application")

    // Only purge old R2 asset after the new state has been persisted
    if (
      current.avatarUrl &&
      body.avatarUrl !== undefined &&
      body.avatarUrl !== current.avatarUrl
    ) {
      await deleteR2AssetByUrl(current.avatarUrl)
    }

    await recordAuditLog({
      actorId: auth.user?.sub ?? null,
      appId: id,
      action: "app.updated",
      targetType: "app",
      targetId: id,
      changes: { fields: Object.keys(body) },
    })

    return NextResponse.json({ success: true, app: updated })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update application"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: RouteParams) {
  const auth = await verifyAdminSession()
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Missing application ID" }, { status: 400 })
  }

  try {
    const apps = await getStoredApps()
    const target = apps.find((a) => a.id === id)

    await deleteAppDatabase(id)
    const remaining = apps.filter((a) => a.id !== id)
    await saveAppsSnapshot(remaining)

    if (target?.avatarUrl) {
      await deleteR2AssetByUrl(target.avatarUrl)
    }

    await recordAuditLog({
      actorId: auth.user?.sub ?? null,
      appId: null,
      action: "app.deleted",
      targetType: "app",
      targetId: id,
      changes: { name: target?.name ?? id },
    })

    return NextResponse.json({ success: true, id })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete application"
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
