import { IconCheck as Check, IconCopy as Copy } from "@workspace/ui/icons"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { AutoResizeTextarea } from "@workspace/ui/components/auto-resize-textarea"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { GeneralField, GENERAL_INPUT_CLASS } from "./general-field"
import { GeneralSection } from "./general-section"

export function GeneralIdentitySection({
  app,
  copiedField,
  onUpdate,
  copyToClipboard,
}: {
  app: AppItem
  copiedField: string | null
  onUpdate: (updates: Partial<AppItem>) => void
  copyToClipboard: (text: string, fieldId: string) => void
}) {
  return (
    <GeneralSection title="Application identity">
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        <GeneralField id="app-name" label="Display name">
          <Input
            id="app-name"
            value={app.name}
            onChange={(event) => onUpdate({ name: event.target.value })}
            className={GENERAL_INPUT_CLASS}
          />
        </GeneralField>

        <GeneralField
          id="app-id"
          label="Application ID"
          description="Also used as OAuth client_id. Cannot be changed."
        >
          <div className="flex h-10 items-center gap-2 rounded-lg bg-background pl-3 pr-1 shadow-[0_0_0_1px_var(--console-input-edge)] transition-shadow duration-150">
            <code className="min-w-0 flex-1 truncate text-xs text-secondary-foreground">
              {app.id}
            </code>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={copiedField === "app-id" ? "Application ID copied" : "Copy application ID"}
              title={copiedField === "app-id" ? "Copied" : "Copy application ID"}
              onClick={() => copyToClipboard(app.id, "app-id")}
              className="text-muted-foreground"
            >
              {copiedField === "app-id" ? (
                <Check className="size-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="size-4" aria-hidden="true" />
              )}
            </Button>
          </div>
        </GeneralField>

        <GeneralField id="app-category" label="Category">
          <Input
            id="app-category"
            value={app.category || ""}
            onChange={(event) => onUpdate({ category: event.target.value })}
            placeholder="web, developer tools, infrastructure"
            className={GENERAL_INPUT_CLASS}
          />
        </GeneralField>

        <GeneralField id="app-contact-email" label="Contact email">
          <Input
            id="app-contact-email"
            type="email"
            value={app.contactEmail || ""}
            onChange={(event) => onUpdate({ contactEmail: event.target.value })}
            placeholder="team@example.com"
            className={GENERAL_INPUT_CLASS}
          />
        </GeneralField>

        <GeneralField id="app-description" label="Description">
          <AutoResizeTextarea
            id="app-description"
            minRows={2}
            value={app.description}
            onChange={(event) => onUpdate({ description: event.target.value })}
            placeholder="Describe what this application does."
            className="w-full rounded-lg border border-transparent bg-background px-3 py-2 text-sm leading-relaxed text-foreground shadow-none outline-none"
          />
        </GeneralField>

        <GeneralField id="app-release-date" label="Release date">
          <Input
            id="app-release-date"
            type="text"
            value={app.releaseDate || ""}
            onChange={(event) => onUpdate({ releaseDate: event.target.value })}
            placeholder="2026-12"
            className={`${GENERAL_INPUT_CLASS} font-mono text-xs`}
          />
        </GeneralField>
      </div>
    </GeneralSection>
  )
}
