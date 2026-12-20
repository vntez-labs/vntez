"use client"

import React, { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { useDirtyDraft } from "@/lib/dirty-state"
import { useSaveShortcut, useUnsavedChangesGuard } from "@/lib/keyboard-utils"
import { queryKeys } from "@/lib/query-keys"
import { AppsEditorHeader } from "../../../features/apps/editor/ui/apps-editor-header"
import { AppsEditorForm, type AppEditorDraft } from "../../../features/apps/editor/ui/apps-editor-form"
import { CreatedSecretDialog } from "../../../features/apps/editor/ui/created-secret-dialog"

const EMPTY_DRAFT: AppEditorDraft = {
  id: "",
  name: "",
  category: "",
  description: "",
  color: "#E5484D",
  platforms: ["Web"],
  url: "",
  status: "active",
  clientType: "public",
  illustrationKey: "ecosystem",
  avatarUrl: "",
  contactEmail: "",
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
  const [createdApplication, setCreatedApplication] = useState<{
    id: string
    clientType: "public" | "confidential"
    secret?: string
  } | null>(null)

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
              clientType: a.clientType || "public",
              illustrationKey: a.illustrationKey || "ecosystem",
              avatarUrl: a.avatarUrl || "",
              contactEmail: a.contactEmail || "",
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
    let integrationResult: {
      id: string
      clientType: "public" | "confidential"
      secret?: string
    } | null = null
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
        clientType: submitted.clientType,
        contactEmail: submitted.contactEmail.trim(),
        illustrationKey: submitted.illustrationKey,
        avatarUrl: submitted.avatarUrl.trim() || null,
      }
      if (editId) {
        const result = await api.put<{ clientSecret?: string; app?: AppItem }>(`/api/apps/${encodeURIComponent(editId)}`, payload)
        if (result.clientSecret && result.app) {
          integrationResult = {
            id: result.app.id,
            clientType: result.app.clientType || submitted.clientType,
            secret: result.clientSecret,
          }
        }
      } else {
        const result = await api.post<{ app: AppItem; clientSecret?: string; secretPrefix?: string }>("/api/apps", payload)
        integrationResult = {
          id: result.app.id,
          clientType: result.app.clientType || submitted.clientType,
          secret: result.clientSecret,
        }
      }
      return submitted
    })
    if (ok) {
      await queryClient.invalidateQueries({ queryKey: queryKeys.apps.list })
      toast.success(editId ? "Application updated" : "Application created")
      if (integrationResult) {
        setCreatedApplication(integrationResult)
        return
      }
      router.push(editId ? `/apps/${encodeURIComponent(editId)}?tab=oauth` : "/apps")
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

      {createdApplication && (
        <CreatedSecretDialog
          appId={createdApplication.id}
          clientType={createdApplication.clientType}
          secret={createdApplication.secret}
          onDone={() => router.push(`/apps/${encodeURIComponent(createdApplication.id)}?tab=oauth`)}
        />
      )}

      <AppsEditorForm
        draft={draft}
        isEdit={Boolean(editId)}
        isUploading={isUploading}
        updateDraft={updateDraft}
        onNameChange={handleNameChange}
        onFileUpload={handleFileUpload}
      />
    </div>
  )
}
