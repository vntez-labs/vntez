"use client"

import React from "react"
import { Input } from "@workspace/ui/components/input"
import { CustomSelect } from "@workspace/ui/components/custom-select"
import type { AppItem } from "@workspace/ui/lib/content-types"

const ILLUSTRATION_OPTIONS = [
  { value: "ecosystem", label: "Ecosystem (Default)" },
  { value: "storage", label: "Object Storage" },
  { value: "iam", label: "Identity & Access (IAM)" },
  { value: "security", label: "Security" },
  { value: "offline", label: "Offline / Edge" },
  { value: "supply-chain", label: "Supply Chain" },
  { value: "telemetry", label: "Telemetry" },
  { value: "sdk", label: "Developer SDK" },
]

const STATUS_OPTIONS = [
  { value: "active", label: "Active (Public)" },
  { value: "draft", label: "Draft (Hidden)" },
]
const CLIENT_TYPE_OPTIONS = [
  { value: "public", label: "Public · PKCE · no client secret" },
  { value: "confidential", label: "Confidential · server-side only" },
]

interface AppsEditorFieldsProps {
  id: string
  setId: (val: string) => void
  isEdit: boolean
  category: string
  setCategory: (val: string) => void
  color: string
  setColor: (val: string) => void
  url: string
  setUrl: (val: string) => void
  illustrationKey: AppItem["illustrationKey"]
  setIllustrationKey: (val: AppItem["illustrationKey"]) => void
  status: "active" | "draft"
  setStatus: (val: "active" | "draft") => void
  clientType: "public" | "confidential"
  setClientType: (val: "public" | "confidential") => void
}

export function AppsEditorFields({
  id,
  setId,
  isEdit,
  category,
  setCategory,
  color,
  setColor,
  url,
  setUrl,
  illustrationKey,
  setIllustrationKey,
  status,
  setStatus,
  clientType,
  setClientType,
}: AppsEditorFieldsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-foreground">
          Application ID (Slug)
        </label>
        <Input
          type="text"
          placeholder="my-application"
          value={id}
          disabled={isEdit}
          onChange={(e) => setId(e.target.value)}
          className="h-9 font-mono text-xs disabled:opacity-60"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-foreground">
          Category
        </label>
        <Input
          type="text"
          placeholder="Developer Tools, Infrastructure..."
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="h-9 text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-foreground">
          Homepage URL
        </label>
        <Input
          type="url"
          value={url}
          placeholder="https://example.vntez.net"
          onChange={(e) => setUrl(e.target.value)}
          className="h-9 font-mono text-xs"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-foreground">
          Registry Status
        </label>
        <CustomSelect
          value={status}
          onChange={(val) => setStatus(val as "active" | "draft")}
          options={STATUS_OPTIONS}
          variant="outline"
          className="w-full"
        />
      </div>

      <div className="space-y-1.5 sm:col-span-2">
        <label className="block text-xs font-medium text-foreground">
          OAuth Client Type
        </label>
        <CustomSelect
          value={clientType}
          onChange={(val) => setClientType(val as "public" | "confidential")}
          options={CLIENT_TYPE_OPTIONS}
          variant="outline"
          className="w-full"
        />
        <p className="text-[11px] text-muted-foreground">
          Public is recommended for browser and mobile apps. Confidential clients keep their secret on the server.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-foreground">
          Brand Accent Color
        </label>
        <div className="flex items-center gap-2">
          <Input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 w-11 cursor-pointer p-1"
          />
          <Input
            type="text"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            className="h-9 flex-1 font-mono text-xs"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-foreground">
          Fallback Illustration
        </label>
        <CustomSelect
          value={illustrationKey || "ecosystem"}
          onChange={(val) => setIllustrationKey(val as AppItem["illustrationKey"])}
          options={ILLUSTRATION_OPTIONS}
          variant="outline"
          className="w-full"
        />
      </div>
    </div>
  )
}
