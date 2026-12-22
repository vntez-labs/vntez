import { GeneralSection } from "./general-section"

export function DatabaseMetadata({
  ownerId,
  createdAt,
  updatedAt,
}: {
  ownerId?: string | null
  createdAt?: string | null
  updatedAt?: string | null
}) {
  return (
    <GeneralSection title="Record details">
      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
        <RecordValue label="Owner ID" value={ownerId || "Not assigned"} />
        <RecordValue label="Created" value={formatDateTime(createdAt)} />
        <RecordValue label="Last updated" value={formatDateTime(updatedAt)} />
      </dl>
    </GeneralSection>
  )
}

function RecordValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
      <dd
        title={value}
        className="mt-1.5 truncate text-xs text-secondary-foreground"
      >
        {value}
      </dd>
    </div>
  )
}

function formatDateTime(value?: string | null): string {
  if (!value) return "Not available"
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
}
