"use client"

import type { ChangeEvent, ReactNode } from "react"
import { Input } from "@workspace/ui/components/input"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { AppsEditorFields } from "./apps-editor-fields"
import { AppBrandingSection } from "./app-branding-section"

export interface AppEditorDraft {
  id: string
  name: string
  category: string
  description: string
  color: string
  platforms: string[]
  url: string
  status: "active" | "draft"
  clientType: "public" | "confidential"
  illustrationKey: AppItem["illustrationKey"]
  avatarUrl: string
  contactEmail: string
}

export function AppsEditorForm({
  draft,
  isEdit,
  isUploading,
  updateDraft,
  onNameChange,
  onFileUpload,
}: {
  draft: AppEditorDraft
  isEdit: boolean
  isUploading: boolean
  updateDraft: (updater: (previous: AppEditorDraft) => AppEditorDraft) => void
  onNameChange: (value: string) => void
  onFileUpload: (event: ChangeEvent<HTMLInputElement>) => void
}) {
  return (
    <div className="divide-y divide-border border-t border-border">
      <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="text-sm font-semibold text-foreground">Application Identity</h2>
          <p className="mt-1 text-xs text-muted-foreground">Name, slug, category, and public description.</p>
        </div>
        <div className="space-y-4 lg:col-span-8">
          <Field label="Application Name *">
            <Input type="text" placeholder="Enter application name..." value={draft.name} onChange={(e) => onNameChange(e.target.value)} className="h-9 text-sm font-medium" />
          </Field>
          <AppsEditorFields
            id={draft.id}
            setId={(id) => updateDraft((p) => ({ ...p, id }))}
            isEdit={isEdit}
            category={draft.category}
            setCategory={(category) => updateDraft((p) => ({ ...p, category }))}
            color={draft.color}
            setColor={(color) => updateDraft((p) => ({ ...p, color }))}
            url={draft.url}
            setUrl={(url) => updateDraft((p) => ({ ...p, url }))}
            illustrationKey={draft.illustrationKey}
            setIllustrationKey={(illustrationKey) => updateDraft((p) => ({ ...p, illustrationKey }))}
            status={draft.status}
            setStatus={(status) => updateDraft((p) => ({ ...p, status }))}
            clientType={draft.clientType}
            setClientType={(clientType) => updateDraft((p) => ({ ...p, clientType }))}
          />
          <Field label="Description *">
            <AutoResizeTextarea
              minRows={3}
              placeholder="Describe what this application does..."
              value={draft.description}
              onChange={(e) => updateDraft((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs leading-relaxed text-foreground outline-none focus:border-primary"
            />
          </Field>
          <Field label="Contact Email">
            <Input type="email" value={draft.contactEmail} onChange={(e) => updateDraft((p) => ({ ...p, contactEmail: e.target.value }))} placeholder="team@example.com" className="h-9 text-xs" />
          </Field>
        </div>
      </section>

      <AppBrandingSection
        avatarUrl={draft.avatarUrl}
        color={draft.color}
        platforms={draft.platforms}
        isUploading={isUploading}
        onAvatarChange={(avatarUrl) => updateDraft((p) => ({ ...p, avatarUrl }))}
        onFileUpload={onFileUpload}
        onRemove={() => updateDraft((p) => ({ ...p, avatarUrl: "" }))}
        setPlatforms={(next) => updateDraft((p) => ({ ...p, platforms: typeof next === "function" ? next(p.platforms) : next }))}
      />
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-foreground">{label}</label>
      {children}
    </div>
  )
}
