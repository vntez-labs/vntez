"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import { useAppWorkspaceStore } from "../../model/app-workspace-store"
import { AppIntegrationSnippet } from "../../../ui/app-integration-snippet"
import { DatabaseMetadata } from "./database-metadata"
import { GeneralDeleteSection } from "./general-delete-section"
import { GeneralIdentitySection } from "./general-identity-section"
import { GeneralPublicListingSection } from "./general-public-listing-section"

export function GeneralTab() {
  const router = useRouter()
  const { app, updateApp, copiedField, copyToClipboard } = useAppWorkspaceStore()
  const [isDeleting, setIsDeleting] = useState(false)

  if (!app) return null

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await api.delete(`/api/apps/${encodeURIComponent(app.id)}`)
      toast.success(`Deleted application "${app.name}"`)
      router.push("/apps")
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete application"
      )
      setIsDeleting(false)
    }
  }

  return (
    <div className="w-full space-y-6">
      <GeneralIdentitySection
        app={app}
        copiedField={copiedField}
        onUpdate={updateApp}
        copyToClipboard={copyToClipboard}
      />
      <GeneralPublicListingSection app={app} onUpdate={updateApp} />
      <section className="console-panel rounded-xl border border-border/80 p-5 shadow-sm sm:p-6">
        <AppIntegrationSnippet
          appId={app.id}
          clientType={app.clientType || "public"}
          redirectUri={app.redirectUris?.[0]}
          active={app.status === "active"}
        />
      </section>
      <DatabaseMetadata
        ownerId={app.ownerId}
        createdAt={app.createdAt}
        updatedAt={app.updatedAt}
      />
      <GeneralDeleteSection
        appId={app.id}
        appName={app.name}
        isDeleting={isDeleting}
        onDelete={handleDelete}
      />
    </div>
  )
}
