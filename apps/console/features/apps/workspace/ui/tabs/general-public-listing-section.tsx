import { Input } from "@workspace/ui/components/input"
import { CustomSelect, type CustomSelectOption } from "@workspace/ui/components/custom-select"
import type { AppItem } from "@workspace/ui/lib/content-types"
import { GeneralField, GENERAL_INPUT_CLASS } from "./general-field"
import { GeneralSection } from "./general-section"

const STATUS_OPTIONS: CustomSelectOption[] = [
  {
    value: "active",
    label: "Active",
    icon: <span className="size-2 shrink-0 rounded-full bg-emerald-500" />,
  },
  {
    value: "draft",
    label: "Draft",
    icon: <span className="size-2 shrink-0 rounded-full bg-zinc-400" />,
  },
]

export function GeneralPublicListingSection({
  app,
  onUpdate,
}: {
  app: AppItem
  onUpdate: (updates: Partial<AppItem>) => void
}) {
  return (
    <GeneralSection title="Public listing">
      <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
        <GeneralField id="app-homepage" label="Homepage URL">
          <Input
            id="app-homepage"
            type="url"
            value={app.url || ""}
            onChange={(event) => onUpdate({ url: event.target.value })}
            placeholder="https://example.com"
            className={`${GENERAL_INPUT_CLASS} font-mono text-xs`}
          />
        </GeneralField>

        <GeneralField label="Listing status">
          <CustomSelect
            ariaLabel="Listing status"
            value={app.status || "active"}
            onChange={(value) => onUpdate({ status: value as "active" | "draft" })}
            options={STATUS_OPTIONS}
            variant="underline"
            className="min-h-10"
          />
        </GeneralField>

        <GeneralField id="app-logo-url" label="Logo URL">
          <Input
            id="app-logo-url"
            type="url"
            value={app.avatarUrl || ""}
            onChange={(event) => onUpdate({ avatarUrl: event.target.value })}
            placeholder="https://example.com/logo.png"
            className={`${GENERAL_INPUT_CLASS} font-mono text-xs sm:col-span-2`}
          />
        </GeneralField>
      </div>
    </GeneralSection>
  )
}
