"use client"

import React, { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { Input } from "@workspace/ui/components/input"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { useDirtyDraft } from "@/lib/dirty-state"
import { useSaveShortcut, useUnsavedChangesGuard } from "@/lib/keyboard-utils"
import { queryKeys } from "@/lib/query-keys"
import { AppsEditorHeader } from "../../../features/apps/editor/ui/apps-editor-header"
import { AppsEditorFields } from "../../../features/apps/editor/ui/apps-editor-fields"
import { CreatedSecretDialog } from "../../../features/apps/editor/ui/created-secret-dialog"
import { AppBrandingSection } from "../../../features/apps/editor/ui/app-branding-section"

interface AppEditorDraft {
  id: string
  name: string
  category: string
  description: string
  color: string
  platforms: string[]
  url: string
  status: "active" | "draft"
  illustrationKey: AppItem["illustrationKey"]
  avatarUrl: string
}

const EMPTY_DRAFT: AppEditorDraft = {
  id: "",
  name: "",
  category: "",
  description: "",
  color: "#E5484D",
  platforms: ["Web"],
  url: "",
  status: "active",
  illustrationKey: "ecosystem",
  avatarUrl: "",
}

export default function AppsEditorPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <Suspense
          fallback={
            <div className="py-12 text-center text-xs text-muted-foreground">
              Loading form...
            </div>
          }
        >
          <AppsEditorContent />
        </Suspense>
      </ConsoleShell>
    </AuthGuard>
  )
}

function AppsEditorContent() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const editId = searchParams.get("id")

  const [isLoading, setIsLoading] = useState(Boolean(editId))
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [createdSecret, setCreatedSecret] = useState<string | null>(null)
  const [createdSecretPrefix, setCreatedSecretPrefix] = useState<string | undefined>()

  const { draft, isDirty, isSaving, updateDraft, syncSnapshot, save } =
    useDirtyDraft<AppEditorDraft>({ initialValue: EMPTY_DRAFT })

  useUnsavedChangesGuard(isDirty)

  useEffect(() => {
    if (!editId) return
    api
      .get<{ success: boolean; app: AppItem }>(
        `/api/apps/${encodeURIComponent(editId)}`
      )
      .then((res) => {
        if (res.success && res.app) {
          const a = res.app
          syncSnapshot(
            {
              id: a.id,
              name: a.name || "",
              category: a.category || "",
              description: a.description || "",
              color: a.color || "#E5484D",
              platforms: a.platforms?.length ? a.platforms : ["Web"],
              url: a.url || "",
              status: a.status === "draft" ? "draft" : "active",
              illustrationKey: a.illustrationKey || "ecosystem",
              avatarUrl: a.avatarUrl || "",
            },
            true
          )
        }
      })
      .catch((err) => {
        setErrorMessage(err instanceof Error ? err.message : "Failed to load application")
      })
      .finally(() => setIsLoading(false))
  }, [editId, syncSnapshot])

  const handleNameChange = (val: string) => {
    updateDraft((prev) => ({
      ...prev,
      name: val,
      id: editId
        ? prev.id
        : val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
    }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setIsUploading(true)
    setErrorMessage(null)
    try {
      const formData = new FormData()
      formData.append("file", file)
      if (draft.id) formData.append("appId", draft.id)

      const data = await api.upload<{ url: string }>("/api/apps/upload", formData)
      updateDraft((prev) => ({ ...prev, avatarUrl: data.url }))
      toast.success("Logo uploaded")
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed"
      setErrorMessage(msg)
      toast.error(msg)
    } finally {
      setIsUploading(false)
    }
  }

  const handleSave = async () => {
    if (!draft.name.trim() || !draft.description.trim()) {
      setErrorMessage("Application name and description are required.")
      return
    }
    setErrorMessage(null)
    let oneTimeSecret: string | undefined
    let oneTimePrefix: string | undefined
    const ok = await save(async (submitted) => {
      const payload = {
        id:
          submitted.id.trim() ||
          submitted.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: submitted.name.trim(),
        category: submitted.category.trim(),
        description: submitted.description.trim(),
        color: submitted.color,
        platforms: submitted.platforms,
        url: submitted.url.trim() || null,
        status: submitted.status,
        illustrationKey: submitted.illustrationKey,
        avatarUrl: submitted.avatarUrl.trim() || null,
      }
      if (editId) {
        const result = await api.put<{ clientSecret?: string; app?: AppItem }>(`/api/apps/${encodeURIComponent(editId)}`, payload)
        oneTimeSecret = result.clientSecret
        oneTimePrefix = result.app?.secretPrefix || undefined
      } else {
        const result = await api.post<{ clientSecret?: string; secretPrefix?: string }>("/api/apps", payload)
        oneTimeSecret = result.clientSecret
        oneTimePrefix = result.secretPrefix
      }
      return submitted
    })
    if (ok) {
      await queryClient.invalidateQueries({ queryKey: queryKeys.apps.list })
      toast.success(editId ? "Application updated" : "Application created")
      if (oneTimeSecret) {
        setCreatedSecret(oneTimeSecret)
        setCreatedSecretPrefix(oneTimePrefix)
        return
      }
      router.push("/apps")
    }
  }

  useSaveShortcut({
    enabled: isDirty && !isSaving,
    onSave: () => {
      void handleSave()
    },
  })

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
        Loading application...
      </div>
    )
  }

  return (
    <div className="w-full max-w-5xl min-w-0 space-y-5">
      <AppsEditorHeader isSaving={isSaving} onSave={handleSave} />

      {errorMessage && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {errorMessage}
        </p>
      )}

      {createdSecret && <CreatedSecretDialog secret={createdSecret} prefix={createdSecretPrefix} onDone={() => router.push("/apps")} />}

      <div className="divide-y divide-border border-t border-border">
        <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-sm font-semibold text-foreground">
              Application Identity
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Name, slug identifier, category, and public description.
            </p>
          </div>
          <div className="space-y-4 lg:col-span-8">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Application Name *
              </label>
              <Input
                type="text"
                placeholder="Enter application name..."
                value={draft.name}
                onChange={(e) => handleNameChange(e.target.value)}
                className="h-9 text-sm font-medium"
              />
            </div>

            <AppsEditorFields
              id={draft.id}
              setId={(id) => updateDraft((p) => ({ ...p, id }))}
              isEdit={Boolean(editId)}
              category={draft.category}
              setCategory={(category) => updateDraft((p) => ({ ...p, category }))}
              color={draft.color}
              setColor={(color) => updateDraft((p) => ({ ...p, color }))}
              url={draft.url}
              setUrl={(url) => updateDraft((p) => ({ ...p, url }))}
              illustrationKey={draft.illustrationKey}
              setIllustrationKey={(illustrationKey) =>
                updateDraft((p) => ({ ...p, illustrationKey }))
              }
              status={draft.status}
              setStatus={(status) => updateDraft((p) => ({ ...p, status }))}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-foreground">
                Description *
              </label>
              <AutoResizeTextarea
                minRows={3}
                placeholder="Describe what this application does..."
                value={draft.description}
                onChange={(e) =>
                  updateDraft((p) => ({ ...p, description: e.target.value }))
                }
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed text-foreground outline-none focus:border-primary"
              />
            </div>
          </div>
        </section>

        <AppBrandingSection
          avatarUrl={draft.avatarUrl}
          color={draft.color}
          platforms={draft.platforms}
          isUploading={isUploading}
          onAvatarChange={(avatarUrl) => updateDraft((p) => ({ ...p, avatarUrl }))}
          onFileUpload={handleFileUpload}
          onRemove={() => updateDraft((p) => ({ ...p, avatarUrl: "" }))}
          setPlatforms={(next) => updateDraft((p) => ({
            ...p,
            platforms: typeof next === "function" ? next(p.platforms) : next,
          }))}
        />
      </div>
    </div>
  )
}
