"use client"

import type { ChangeEvent } from "react"
import { IconLock as Lock, IconPlus as Plus, IconWorld as World } from "@workspace/ui/icons"
import { Input } from "@workspace/ui/components/input"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import type { AppItem } from "@workspace/ui/lib/content-types"
import type { EditorStep } from "./apps-editor-stepper"
import { ClientTypeCard, Field } from "./apps-editor-primitives"
import { PaperAvatarUploader } from "./paper-avatar-uploader"
import type { AppIdAvailabilityStatus } from "../model/use-app-id-availability"

export interface AppEditorDraft {
  id: string
  name: string
  category: string
  description: string
  platforms: string[]
  url: string
  status: "active" | "draft"
  clientType: "public" | "confidential"
  redirectUris: string[]
  illustrationKey: AppItem["illustrationKey"]
  avatarUrl: string
  contactEmail: string
}

const STATUS_OPTIONS = [
  { value: "active", label: "Active (Public)" },
  { value: "draft", label: "Draft (Hidden)" },
]

export function AppsEditorForm({
  draft,
  isEdit,
  activeStep,
  isUploading,
  idAvailabilityStatus,
  updateDraft,
  onNameChange,
  onFileUpload,
}: {
  draft: AppEditorDraft
  isEdit: boolean
  activeStep: EditorStep
  isUploading: boolean
  idAvailabilityStatus: AppIdAvailabilityStatus
  updateDraft: (updater: (previous: AppEditorDraft) => AppEditorDraft) => void
  onNameChange: (value: string) => void
  onFileUpload: (event: ChangeEvent<HTMLInputElement>) => void
}) {
  const previewId = draft.id.trim() || "my-application"
  const showIdentity = isEdit || activeStep === 1
  const showAuth = isEdit || activeStep === 2

  const quickUris = [
    "http://localhost:3000/api/auth/callback",
    `https://${previewId}.vntez.net/api/auth/callback`,
    ...(draft.clientType === "public" ? [`vntez-${previewId}://auth/callback`] : []),
  ]

  const addQuickUri = (uri: string) => {
    updateDraft((p) => (p.redirectUris.includes(uri) ? p : { ...p, redirectUris: [...p.redirectUris, uri] }))
  }

  return (
    <div className="w-full space-y-6">
      {showIdentity && (
        <section className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Name" required>
              <Input
                type="text"
                placeholder="My Application"
                value={draft.name}
                onChange={(e) => onNameChange(e.target.value)}
                className="h-9 bg-secondary/40 text-sm font-medium"
                autoFocus
              />
            </Field>

            <Field label="App ID (slug / client_id)" required>
              <Input
                type="text"
                placeholder="my-application"
                value={draft.id}
                disabled={isEdit}
                aria-invalid={idAvailabilityStatus === "taken"}
                aria-describedby={draft.id ? "app-id-availability" : undefined}
                onChange={(e) => updateDraft((p) => ({ ...p, id: e.target.value }))}
                className="h-9 bg-secondary/40 font-mono text-xs disabled:opacity-60"
              />
              {draft.id && idAvailabilityStatus !== "idle" && (
                <p
                  id="app-id-availability"
                  aria-live="polite"
                  role={idAvailabilityStatus === "taken" || idAvailabilityStatus === "error" ? "alert" : undefined}
                  className={`text-xs ${idAvailabilityStatus === "available" ? "text-emerald-700 dark:text-emerald-300" : idAvailabilityStatus === "taken" || idAvailabilityStatus === "error" ? "text-destructive" : "text-muted-foreground"}`}
                >
                  {idAvailabilityStatus === "available" && "This ID is available."}
                  {idAvailabilityStatus === "checking" && "Checking this ID…"}
                  {idAvailabilityStatus === "taken" && "This ID already exists. Choose another ID."}
                  {idAvailabilityStatus === "error" && "Could not check this ID. Refresh and try again."}
                </p>
              )}
            </Field>
          </div>

          <Field label="Description">
            <AutoResizeTextarea
              minRows={2}
              placeholder="Optional short description"
              value={draft.description}
              onChange={(e) => updateDraft((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-md border-0 bg-secondary/40 px-3 py-2 text-xs leading-relaxed text-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
          </Field>

          <PaperAvatarUploader
            required
            avatarUrl={draft.avatarUrl}
            setAvatarUrl={(avatarUrl) => updateDraft((p) => ({ ...p, avatarUrl }))}
            isUploading={isUploading}
            onFileUpload={onFileUpload}
            onRemove={() => updateDraft((p) => ({ ...p, avatarUrl: "" }))}
          />

          {isEdit && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Status">
                <CustomSelect
                  value={draft.status}
                  onChange={(val) => updateDraft((p) => ({ ...p, status: val as "active" | "draft" }))}
                  options={STATUS_OPTIONS}
                  variant="outline"
                  className="w-full"
                />
              </Field>
              <Field label="Homepage URL">
                <Input
                  type="url"
                  value={draft.url}
                  placeholder="https://example.vntez.net"
                  onChange={(e) => updateDraft((p) => ({ ...p, url: e.target.value }))}
                  className="h-9 bg-secondary/40 font-mono text-xs"
                />
              </Field>
            </div>
          )}
        </section>
      )}

      {showAuth && (
        <section className="space-y-5">
          <Field label="Client type" required>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label="OAuth Client Type">
              <ClientTypeCard
                selected={draft.clientType === "public"}
                icon={<World className="size-4" />}
                title="Public (PKCE)"
                description="Browser, mobile, and desktop apps. No secret."
                onClick={() => updateDraft((p) => ({ ...p, clientType: "public" }))}
              />
              <ClientTypeCard
                selected={draft.clientType === "confidential"}
                icon={<Lock className="size-4" />}
                title="Confidential"
                description="Server-side apps & APIs. One-time secret."
                onClick={() => updateDraft((p) => ({ ...p, clientType: "confidential" }))}
              />
            </div>
          </Field>

          <Field label="Redirect URIs">
            <AutoResizeTextarea
              minRows={3}
              value={draft.redirectUris.join("\n")}
              onChange={(e) =>
                updateDraft((p) => ({
                  ...p,
                  redirectUris: e.target.value.split("\n").map((v) => v.trim()).filter(Boolean),
                }))
              }
              placeholder="http://localhost:3000/api/auth/callback"
              className="w-full rounded-md border-0 bg-secondary/40 px-3 py-2 font-mono text-xs leading-relaxed text-foreground outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {quickUris.map((uri) => (
                <button
                  key={uri}
                  type="button"
                  onClick={() => addQuickUri(uri)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-secondary px-2 py-1 font-mono text-[11px] text-secondary-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <Plus className="size-3" />
                  <span>{uri}</span>
                </button>
              ))}
            </div>
          </Field>
        </section>
      )}
    </div>
  )
}
