"use client"

import { Input } from "@workspace/ui/components/input"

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
    <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h2 className="text-sm font-semibold text-foreground">Database Metadata</h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Read-only ownership and audit timestamps from the application record.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
        <ReadOnlyValue label="Owner ID" value={ownerId || "Not assigned"} />
        <ReadOnlyValue label="Created At" value={formatDateTime(createdAt)} />
        <ReadOnlyValue label="Updated At" value={formatDateTime(updatedAt)} />
      </div>
    </section>
  )
}

function ReadOnlyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium text-foreground">{label}</label>
      <Input type="text" readOnly value={value} className="h-9 bg-secondary font-mono text-xs" />
    </div>
  )
}

function formatDateTime(value?: string | null): string {
  if (!value) return "Not available"
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}
