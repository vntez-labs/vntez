"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { Vntez } from "@vntez/sdk"

const projectKey = process.env.NEXT_PUBLIC_VNTEZ_ANALYTICS_KEY?.trim()
const analytics = projectKey
  ? new Vntez({
      analytics: {
        endpoint: "https://analytics.hnamhocit.workers.dev",
        projectKey,
      },
    })
  : null

export function AnalyticsRouteTracker() {
  const pathname = usePathname()
  const lastTrackedPath = useRef<string | null>(null)

  useEffect(() => {
    if (!analytics || !pathname || lastTrackedPath.current === pathname) return

    lastTrackedPath.current = pathname
    analytics.analytics.page(pathname)
  }, [pathname])

  return null
}
