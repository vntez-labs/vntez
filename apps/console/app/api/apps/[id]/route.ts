import { NextResponse } from "next/server"
import { z } from "zod"
import { auth as vntezAuth } from "@/app/api/auth/[...vntez]/route"
import { verifyAppAccess } from "@/lib/admin-guard"
import {
  getFullAppWorkspace,
  saveFullAppWorkspace,
} from "@/features/apps/server/storage-service"
import { deleteAppWorkspaceData, prepareAppDeletion } from "@/features/apps/server/app-deletion"
import { deleteR2AssetByKey, deleteR2AssetByUrl, extractR2KeyFromUrl } from "@/features/storage/server/r2-gc"
import { logAudit } from "@/features/audit-logs/server/audit-log"
import { DatabaseConflictError } from "@/features/database/model/errors"
import { getSupabaseAdminClient } from "@/lib/supabase"
import { generateAppSecret, getAppSecretPrefix, hashAppSecret } from "@/features/apps/server/repository"
import { deleteOAuthConsentsForClient, revokeOAuthRefreshTokens } from "@/lib/oauth-storage"
import { deleteAppAnalyticsProject } from "@/features/analytics/server/app-analytics-api"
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
  status: z.enum(["active", "draft", "inactive"]).optional(),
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
  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Missing application ID" }, { status: 400 })
  }
  const auth = await verifyAppAccess(id)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const app = await getFullAppWorkspace(id)
  if (!app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 })
  }

  return NextResponse.json({ success: true, app })
}

export async function PUT(req: Request, { params }: RouteParams) {
  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Missing application ID" }, { status: 400 })
  }
  const auth = await verifyAppAccess(id)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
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
      await logAudit({
        actorId: auth.user.sub,
        appId: id,
        action: "app.secret_created",
        targetType: "app_secret",
        targetId: id,
        changes: { secret_prefix: updated.secretPrefix },
      })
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

export async function DELETE(request: Request, { params }: RouteParams) {
  const { id } = await params
  if (!id) {
    return NextResponse.json({ error: "Missing application ID" }, { status: 400 })
  }
  const auth = await verifyAppAccess(id)
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const iam = await vntezAuth.requireAuth(request)
  if (!iam.authorized) {
    return NextResponse.json({ error: iam.error }, { status: iam.status })
  }
  const withCookie = (body: unknown, status: number) => {
    const response = NextResponse.json(body, { status })
    if (iam.setCookieHeader) response.headers.append("Set-Cookie", iam.setCookieHeader)
    return response
  }

  let deletionStage = "prepare"
  try {
    const plan = await prepareAppDeletion(id)
    deletionStage = "revoke_oauth_tokens"
    await revokeOAuthRefreshTokens({ clientId: id })
    deletionStage = "delete_oauth_consents"
    await deleteOAuthConsentsForClient(id)

    deletionStage = "delete_analytics"
    const analytics = await deleteAppAnalyticsProject(id, iam.accessToken)
    if (!analytics.ok) {
      await logAudit({
        actorId: auth.user?.sub ?? null,
        appId: id,
        action: "app.delete_failed",
        targetType: "app",
        targetId: id,
        changes: { stage: deletionStage, status: analytics.status },
      })
      return withCookie({ error: analytics.error }, analytics.status)
    }

    deletionStage = "delete_avatar"
    const avatarKey = extractR2KeyFromUrl(plan.target.avatarUrl)
    if (avatarKey && !(await deleteR2AssetByKey(avatarKey))) {
      throw new Error("Could not delete the application avatar from storage")
    }
    deletionStage = "delete_workspace_records"
    await deleteAppWorkspaceData(id, plan.remainingApps)

    await logAudit({
      actorId: auth.user?.sub ?? null,
      appId: null,
      action: "app.deleted",
      targetType: "app",
      targetId: id,
      changes: { name: plan.target.name, analyticsProjectDeleted: analytics.ok },
    })

    return withCookie({ success: true, id, analyticsDeleted: true }, 200)
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Failed to delete application"
    await logAudit({
      actorId: auth.user?.sub ?? null,
      appId: id,
      action: "app.delete_failed",
      targetType: "app",
      targetId: id,
      changes: { stage: deletionStage },
    })
    return withCookie({ error: msg }, 500)
  }
}
