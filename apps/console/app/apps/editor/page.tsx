"use client"

import React, { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { IconArrowLeft as ArrowLeft, IconArrowRight as ArrowRight, IconCircleCheck as CircleCheck, IconLoader2 as Loader2 } from "@workspace/ui/icons"
import { AuthGuard } from "@workspace/auth/guard"
import { ConsoleShell } from "@/components/console/shell/shell"
import { Button } from "@workspace/ui/components/button"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { useDirtyDraft } from "@/lib/dirty-state"
import { useSaveShortcut, useUnsavedChangesGuard } from "@/lib/keyboard-utils"
import { queryKeys } from "@/lib/query-keys"
import { AppsEditorHeader } from "../../../features/apps/editor/ui/apps-editor-header"
import { AppsEditorForm, type AppEditorDraft } from "../../../features/apps/editor/ui/apps-editor-form"
import { AppsEditorStepper, type EditorStep } from "../../../features/apps/editor/ui/apps-editor-stepper"
import { SdkSnippetPanel } from "../../../features/apps/ui/sdk-snippet/sdk-snippet-panel"
import { useAppIdAvailability } from "../../../features/apps/editor/model/use-app-id-availability"
import { validateAppEditorStepOne } from "../../../features/apps/editor/model/validate-app-editor-step"

const EMPTY_DRAFT: AppEditorDraft = {
  id: "",
  name: "",
  category: "",
  description: "",
  platforms: ["Web"],
  url: "",
  status: "active",
  clientType: "public",
  redirectUris: ["http://localhost:3000/api/auth/callback"],
  illustrationKey: "ecosystem",
  avatarUrl: "",
  contactEmail: "",
}

export default function AppsEditorPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <Suspense fallback={<div className="py-12 text-center text-xs text-muted-foreground">Loading form...</div>}>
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
  const isEdit = Boolean(editId)

  const [activeStep, setActiveStep] = useState<EditorStep>(1)
  const [isLoading, setIsLoading] = useState(isEdit)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [createdApplication, setCreatedApplication] = useState<{
    id: string
    clientType: "public" | "confidential"
    secret?: string
  } | null>(null)

  const { draft, isDirty, isSaving, updateDraft, syncSnapshot, save } =
    useDirtyDraft<AppEditorDraft>({ initialValue: EMPTY_DRAFT })
  const idAvailability = useAppIdAvailability(draft.id, !isEdit)

  useUnsavedChangesGuard(isDirty && activeStep < 3)

  useEffect(() => {
    if (!editId) return
    api
      .get<{ success: boolean; app: AppItem }>(`/api/apps/${encodeURIComponent(editId)}`)
      .then((res) => {
        if (res.success && res.app) {
          const a = res.app
          syncSnapshot(
            {
              id: a.id,
              name: a.name || "",
              category: a.category || "",
              description: a.description || "",
              platforms: a.platforms?.length ? a.platforms : ["Web"],
              url: a.url || "",
              status: a.status === "draft" ? "draft" : "active",
              clientType: a.clientType || "public",
              redirectUris: a.redirectUris?.length ? a.redirectUris : [],
              illustrationKey: a.illustrationKey || "ecosystem",
              avatarUrl: a.avatarUrl || "",
              contactEmail: a.contactEmail || "",
            },
            true
          )
        }
      })
      .catch((err) => setErrorMessage(err instanceof Error ? err.message : "Failed to load application"))
      .finally(() => setIsLoading(false))
  }, [editId, syncSnapshot])

  const handleNameChange = (val: string) => {
    updateDraft((prev) => ({
      ...prev,
      name: val,
      id: isEdit ? prev.id : val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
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

  const validateStepOne = () => validateAppEditorStepOne(draft.name, draft.id, draft.avatarUrl, isEdit, idAvailability.status)

  const handleNextStep = () => {
    const err = validateStepOne()
    if (err) {
      setErrorMessage(err)
      return
    }
    setErrorMessage(null)
    setActiveStep(2)
  }

  const handleSave = async () => {
    const err = validateStepOne()
    if (err) {
      setErrorMessage(err)
      if (!isEdit) setActiveStep(1)
      return
    }
    setErrorMessage(null)
    let integrationResult: { id: string; clientType: "public" | "confidential"; secret?: string } | null = null
    const ok = await save(async (submitted) => {
      const payload = {
        id: submitted.id.trim() || submitted.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: submitted.name.trim(),
        category: submitted.category.trim(),
        description: submitted.description.trim(),
        platforms: submitted.platforms,
        url: submitted.url.trim() || null,
        status: submitted.status,
        clientType: submitted.clientType,
        redirectUris: submitted.redirectUris,
        contactEmail: submitted.contactEmail.trim(),
        illustrationKey: submitted.illustrationKey,
        avatarUrl: submitted.avatarUrl.trim() || null,
      }
      if (editId) {
        const result = await api.put<{ clientSecret?: string; app?: AppItem }>(`/api/apps/${encodeURIComponent(editId)}`, payload)
        if (result.clientSecret && result.app) {
          integrationResult = { id: result.app.id, clientType: result.app.clientType || submitted.clientType, secret: result.clientSecret }
        }
      } else {
        const result = await api.post<{ app: AppItem; clientSecret?: string }>("/api/apps", payload)
        integrationResult = { id: result.app.id, clientType: result.app.clientType || submitted.clientType, secret: result.clientSecret }
      }
      return submitted
    })
    if (ok) {
      await queryClient.invalidateQueries({ queryKey: queryKeys.apps.list })
      toast.success(isEdit ? "Application updated" : "Application created")
      if (integrationResult) {
        setCreatedApplication(integrationResult)
        setActiveStep(3)
        return
      }
      router.push(editId ? `/apps/${encodeURIComponent(editId)}?tab=oauth` : "/apps")
    }
  }

  useSaveShortcut({ enabled: isEdit && isDirty && !isSaving, onSave: () => { void handleSave() } })

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">Loading application...</div>
  }

  return (
    <div className="w-full min-w-0 space-y-6">
      <AppsEditorHeader isEdit={isEdit} isSaving={isSaving} onSave={handleSave} />

      <div className="flex w-full flex-col gap-8 lg:flex-row lg:items-start">
        {!isEdit && <AppsEditorStepper activeStep={activeStep} onSelectStep={setActiveStep} />}

        <div className="min-w-0 flex-1 space-y-6">
          {errorMessage && (
            <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
              {errorMessage}
            </p>
          )}

          {activeStep === 3 && createdApplication ? (
            <section className="w-full space-y-5">
              <div className="flex items-start gap-3">
                <CircleCheck className="mt-0.5 size-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <div className="space-y-1">
                  <h2 className="text-base font-semibold text-foreground">Application registered</h2>
                  <p className="text-xs text-muted-foreground">
                    Client ID <code className="rounded bg-secondary px-1.5 py-0.5 font-mono text-foreground">{createdApplication.id}</code> is ready.
                  </p>
                </div>
              </div>

              <SdkSnippetPanel
                appId={createdApplication.id}
                clientType={createdApplication.clientType}
                redirectUri={draft.redirectUris[0]}
                secret={createdApplication.secret}
                defaultTab={createdApplication.clientType === "confidential" ? "next" : "auth"}
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <Link href="/apps">
                  <Button type="button" variant="ghost" size="sm" className="cursor-pointer text-xs">
                    Back to Applications
                  </Button>
                </Link>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => router.push(`/apps/${encodeURIComponent(createdApplication.id)}?tab=oauth`)}
                  className="cursor-pointer gap-1.5 text-xs font-semibold"
                >
                  <span>Continue to console</span>
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </section>
          ) : (
            <>
              <AppsEditorForm
                draft={draft}
                isEdit={isEdit}
                activeStep={activeStep}
                isUploading={isUploading}
                idAvailabilityStatus={idAvailability.status}
                updateDraft={updateDraft}
                onNameChange={handleNameChange}
                onFileUpload={handleFileUpload}
              />

              {!isEdit && (
                <div className="flex items-center justify-between gap-3 pt-2">
                  {activeStep === 1 ? (
                    <Link href="/apps">
                      <Button type="button" variant="ghost" size="sm" className="cursor-pointer text-xs">
                        Cancel
                      </Button>
                    </Link>
                  ) : (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setActiveStep(1)} className="cursor-pointer gap-1.5 text-xs">
                      <ArrowLeft className="size-3.5" aria-hidden="true" />
                      <span>Back</span>
                    </Button>
                  )}

                  {activeStep === 1 ? (
                    <Button type="button" size="sm" onClick={handleNextStep} className="cursor-pointer gap-1.5 px-5 text-xs font-semibold">
                      <span>Continue</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Button>
                  ) : (
                    <Button type="button" size="sm" onClick={handleSave} disabled={isSaving} className="cursor-pointer gap-1.5 px-5 text-xs font-semibold">
                      {isSaving && <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />}
                      <span>{isSaving ? "Registering…" : "Register app & continue"}</span>
                      {!isSaving && <ArrowRight className="size-3.5" aria-hidden="true" />}
                    </Button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
