"use client"

import { useEffect, useState } from "react"
import { api } from "@workspace/ui/lib/api-client"

export type AppIdAvailabilityStatus =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "error"

export function useAppIdAvailability(id: string, enabled: boolean) {
  const [existingIds, setExistingIds] = useState<string[] | null>(null)
  const [failed, setFailed] = useState(false)
  const normalizedId = id.trim()

  useEffect(() => {
    if (!enabled) return
    let active = true

    api
      .get<{ apps: { id: string }[] }>("/api/apps", { silent: true })
      .then((result) => {
        if (!Array.isArray(result.apps)) throw new Error("Invalid app list")
        if (active) setExistingIds(result.apps.map((app) => app.id))
      })
      .catch(() => {
        if (active) setFailed(true)
      })

    return () => {
      active = false
    }
  }, [enabled])

  let status: AppIdAvailabilityStatus = "idle"
  if (enabled && normalizedId) {
    if (existingIds) status = existingIds.includes(normalizedId) ? "taken" : "available"
    else status = failed ? "error" : "checking"
  }

  return { status }
}
