import { NextResponse } from "next/server"
import { z } from "zod"
import { verifyAdminSession } from "@/lib/admin-guard"
import {
  getFullAppWorkspace,
  saveFullAppWorkspace,
} from "@/features/apps/server/storage-service"
import { deleteAppDatabase, saveAppsSnapshot } from "@/features/apps/server/public-storage"
import { getStoredApps } from "@/features/storage/server/storage-content"
import { deleteR2AssetByUrl } from "@/features/storage/server/r2-gc"
import { logAudit } from "@/features/audit-logs/server/audit-log"
import { DatabaseConflictError } from "@/features/database/model/errors"
import { getSupabaseAdminClient } from "@/lib/supabase"
import { generateAppSecret, getAppSecretPrefix, hashAppSecret } from "@/features/apps/server/repository"
import { revokeOAuthRefreshTokens } from "@/lib/oauth-storage"
import type { AppItem } from "@workspace/ui/lib/content-types"

interface RouteParams {
  params: Promise<{ id: string }>
}

const appRoleSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  description: z.string().optional(),
  isSystem: z.boolean().optional(),
})
const docPageSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  category: z.string().optional(),
  content: z.string(),
  order: z.number().optional(),
  updatedAt: z.string().optional(),
})
const legalDocumentSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  version: z.string().optional(),
  effectiveDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "effectiveDate must use YYYY-MM-DD").optional(),
  content: z.string(),
  updatedAt: z.string().optional(),
})
const permissionSchema = z.string().regex(/^[^:]+:.+$/, "Permissions must use resource:action format")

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
  status: z.enum(["active", "draft", "pending", "rejected"]).optional(),
  releaseDate: z.string().optional(),
  clientType: z.enum(["public", "confidential"]).nullable().optional(),
  redirectUris: z.array(z.string()).optional(),
  isInternal: z.boolean().optional(),
  contactEmail: z.union([z.string().trim().email(), z.literal("")]).nullable().optional(),
  roles: z.array(appRoleSchema).optional(),
  resources: z.array(z.string()).optional(),
  rolePermissions: z.record(z.string(), z.array(permissionSchema)).optional(),
  docsPages: z.array(docPageSchema).optional(),
  legalDocuments: z.array(legalDocumentSchema).optional(),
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

    if (current.status === "pending" && body.status === "active") {
      return NextResponse.json({ error: "Review pending submissions through the app requests approval flow" }, { status: 400 })
    }

    const db = getSupabaseAdminClient()
    const { data: credentials, error: credentialsError } = await db.from("apps")
      .select("app_secret, secret_prefix, client_type").eq("id", id).maybeSingle()
    if (credentialsError) throw credentialsError
    const currentClientType = credentials?.client_type || current.clientType || null
    const nextClientType = body.clientType === undefined ? currentClientType : body.clientType
    const secretNeedsReplacement = !/^sha256:v1:[0-9a-f]{64}$/.test(credentials?.app_secret || "")
    const nextSecret = nextClientType === "confidential" && (
      currentClientType !== "confidential" || secretNeedsReplacement
    ) ? generateAppSecret() : null
    const updated: AppItem = {
      ...current,
      ...body,
      id,
      clientId: id,
      clientType: nextClientType,
      secretPrefix: nextSecret ? getAppSecretPrefix(nextSecret) : credentials?.secret_prefix || current.secretPrefix,
      updatedAt: new Date().toISOString(),
    }
    if (nextClientType === "public") updated.secretPrefix = null
    if (body.contactEmail !== undefined) updated.contactEmail = body.contactEmail?.trim().toLowerCase() || null

    const saved = await saveFullAppWorkspace(
      updated,
      auth.user.sub,
      body.roles !== undefined || body.rolePermissions !== undefined
    )
    if (!saved) throw new Error("Failed to save application")
    if (nextSecret) {
      const { error } = await db.from("apps").update({
        app_secret: hashAppSecret(nextSecret),
        secret_prefix: updated.secretPrefix,
      })
        .eq("id", id)
      if (error) throw error
    }
    if ((body.status && body.status !== "active" && current.status === "active") ||
      (body.clientType !== undefined && body.clientType !== currentClientType)) {
      await revokeOAuthRefreshTokens({ clientId: id })
    }

    // Only purge old R2 asset after the new state has been persisted
    if (
      current.avatarUrl &&
      body.avatarUrl !== undefined &&
      body.avatarUrl !== current.avatarUrl
    ) {
      await deleteR2AssetByUrl(current.avatarUrl)
    }

    await logAudit({
      actorId: auth.user?.sub ?? null,
      appId: id,
      action: "app.updated",
      targetType: "app",
      targetId: id,
      changes: { fields: Object.keys(body) },
    })
    if (body.status && body.status !== current.status) {
      await logAudit({
        actorId: auth.user.sub,
        appId: id,
        action: "app.status_changed",
        targetType: "app",
        targetId: id,
        changes: { from: current.status, to: body.status },
      })
    }

    return NextResponse.json({ success: true, app: updated, ...(nextSecret ? { clientSecret: nextSecret } : {}) })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to update application"
    return NextResponse.json({ error: msg }, { status: err instanceof DatabaseConflictError ? 409 : 500 })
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
    const apps = await getStoredApps(true)
    const target = apps.find((a) => a.id === id)

    await revokeOAuthRefreshTokens({ clientId: id })
    await deleteAppDatabase(id)
    const remaining = apps.filter((a) => a.id !== id)
    await saveAppsSnapshot(remaining)

    if (target?.avatarUrl) {
      await deleteR2AssetByUrl(target.avatarUrl)
    }

    await logAudit({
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
