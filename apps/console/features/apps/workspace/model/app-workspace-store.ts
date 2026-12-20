import { create } from "zustand"
import { toast } from "@workspace/ui/components/toaster"
import { api } from "@workspace/ui/lib/api-client"
import type { AppItem } from "@workspace/ui/lib/content-types"
import {
  canonicalizeValue,
  isDeepEqual,
  normalizeNullableString,
} from "@/lib/dirty-state"
import type { WorkspaceTab } from "./types"

/**
 * Normalizes an AppItem to its persisted contract fields for accurate dirty-state comparison.
 * Excludes transient/derived fields (`updatedAt`, `clientSecret`, `docsMdx`, `legal`).
 */
export function normalizeAppForComparison(app: AppItem | null): unknown {
  if (!app) return null
  return canonicalizeValue({
    id: app.id,
    name: (app.name || "").trim(),
    description: (app.description || "").trim(),
    category: (app.category || "").trim(),
    releaseDate: app.releaseDate || "",
    url: normalizeNullableString(app.url),
    avatarUrl: normalizeNullableString(app.avatarUrl),
    contactEmail: normalizeNullableString(app.contactEmail),
    clientType: app.clientType || null,
    color: app.color || "#E5484D",
    status: app.status || "active",
    platforms: app.platforms || [],
    redirectUris: (app.redirectUris || []).map((u) => u.trim()).filter(Boolean),
    isInternal: Boolean(app.isInternal),
    roles: app.roles || [],
    resources: app.resources || [],
    rolePermissions: Object.fromEntries(
      Object.entries(app.rolePermissions || {}).map(([roleId, perms]) => [
        roleId,
        [...new Set(perms)].sort(),
      ])
    ),
    docsPages: (app.docsPages || []).map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category || "",
      content: p.content || "",
    })),
    legalDocuments: (app.legalDocuments || []).map((d) => ({
      slug: d.slug,
      title: d.title,
      version: d.version || "1.0",
      effectiveDate: d.effectiveDate || "",
      content: d.content || "",
    })),
    remoteConfig: app.remoteConfig || {},
  })
}

export function isAppDraftDirty(
  persisted: AppItem | null,
  draft: AppItem | null
): boolean {
  if (!persisted || !draft) return false
  return !isDeepEqual(
    normalizeAppForComparison(persisted),
    normalizeAppForComparison(draft)
  )
}

interface WorkspaceState {
  persistedApp: AppItem | null
  app: AppItem | null
  activeTab: WorkspaceTab
  isLoading: boolean
  isSaving: boolean
  isRotatingSecret: boolean
  isDirty: boolean
  copiedField: string | null
  errorMessage: string | null

  setActiveTab: (tab: WorkspaceTab) => void
  fetchApp: (id: string) => Promise<void>
  updateApp: (updates: Partial<AppItem>) => void
  discardChanges: () => void
  rotateSecret: () => Promise<void>
  saveChanges: () => Promise<boolean>
  copyToClipboard: (text: string, fieldId: string) => void
}

export const useAppWorkspaceStore = create<WorkspaceState>((set, get) => ({
  persistedApp: null,
  app: null,
  activeTab: "general",
  isLoading: true,
  isSaving: false,
  isRotatingSecret: false,
  isDirty: false,
  copiedField: null,
  errorMessage: null,

  setActiveTab: (activeTab) => set({ activeTab }),

  fetchApp: async (id: string) => {
    const prev = get()
    const switchingApp = prev.persistedApp?.id !== id
    set({ isLoading: switchingApp, errorMessage: null })
    try {
      const data = await api.get<{ success: boolean; app: AppItem }>(
        `/api/apps/${encodeURIComponent(id)}`
      )
      const current = get()
      // Preserve unsaved draft if this was a background refetch of the same app
      if (!switchingApp && current.isDirty && current.app?.id === id) {
        set({
          persistedApp: data.app,
          isDirty: isAppDraftDirty(data.app, current.app),
        })
      } else {
        set({
          persistedApp: data.app,
          app: data.app,
          isDirty: false,
        })
      }
    } catch (err: unknown) {
      set({ errorMessage: err instanceof Error ? err.message : String(err) })
    } finally {
      set({ isLoading: false })
    }
  },

  updateApp: (updates) => {
    const { app, persistedApp } = get()
    if (!app) return
    const nextDraft = { ...app, ...updates }
    set({
      app: nextDraft,
      isDirty: isAppDraftDirty(persistedApp, nextDraft),
    })
  },

  discardChanges: () => {
    const { persistedApp } = get()
    if (!persistedApp) return
    set({
      app: persistedApp,
      isDirty: false,
    })
    toast.info("Discarded unsaved changes")
  },

  rotateSecret: async () => {
    const { app, persistedApp } = get()
    if (!app) return
    if (
      !confirm(
        "Rotate Client Secret? Services using the previous secret may be interrupted."
      )
    ) {
      return
    }

    set({ isRotatingSecret: true, errorMessage: null })
    try {
      const data = await api.post<{ success: boolean; clientSecret: string; secretPrefix: string }>(
        `/api/apps/${encodeURIComponent(app.id)}/rotate-secret`
      )
      const nextDraft = {
        ...get().app!,
        clientType: "confidential" as const,
        clientSecret: data.clientSecret,
        secretPrefix: data.secretPrefix,
      }
      const nextPersisted = persistedApp
        ? { ...persistedApp, clientType: "confidential" as const, secretPrefix: data.secretPrefix }
        : persistedApp
      set({
        app: nextDraft,
        persistedApp: nextPersisted,
        isDirty: isAppDraftDirty(nextPersisted, nextDraft),
      })
      toast.success("Client secret rotated")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to rotate secret")
    } finally {
      set({ isRotatingSecret: false })
    }
  },

  saveChanges: async () => {
    const { app, isDirty } = get()
    if (!app || !isDirty) return false

    const submittedDraft = app
    const submittedNorm = normalizeAppForComparison(submittedDraft)
    set({ isSaving: true, errorMessage: null })
    try {
      const data = await api.put<{ success: boolean; app: AppItem; clientSecret?: string }>(
        `/api/apps/${encodeURIComponent(submittedDraft.id)}`,
        submittedDraft
      )
      const savedApp = data.clientSecret
        ? { ...data.app, clientSecret: data.clientSecret }
        : data.app
      const latestDraft = get().app
      const editedInFlight =
        latestDraft !== null &&
        !isDeepEqual(normalizeAppForComparison(latestDraft), submittedNorm)

      if (editedInFlight && latestDraft) {
        set({
          persistedApp: savedApp,
          isDirty: isAppDraftDirty(data.app, latestDraft),
        })
      } else {
        set({
          persistedApp: savedApp,
          app: savedApp,
          isDirty: false,
        })
      }
      toast.success("Application settings saved")
      return true
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      set({ errorMessage: msg })
      toast.error(msg)
      return false
    } finally {
      set({ isSaving: false })
    }
  },

  copyToClipboard: (text: string, fieldId: string) => {
    void navigator.clipboard.writeText(text)
    set({ copiedField: fieldId })
    toast.success("Copied to clipboard")
    setTimeout(() => {
      if (get().copiedField === fieldId) {
        set({ copiedField: null })
      }
    }, 2000)
  },
}))
