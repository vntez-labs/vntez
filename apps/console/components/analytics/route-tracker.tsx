"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { initializeApp } from "@vntez/sdk/app"
import { getAnalytics } from "@vntez/sdk/analytics"
import { ANALYTICS_ENDPOINT } from "@/lib/analytics"

const projectKey = process.env.NEXT_PUBLIC_VNTEZ_ANALYTICS_KEY?.trim()
const analytics = projectKey
  ? getAnalytics(initializeApp({
      analytics: {
        endpoint: ANALYTICS_ENDPOINT,
        projectKey,
      },
    }))
  : null

export function AnalyticsRouteTracker() {
  const pathname = usePathname()
  const lastTrackedPath = useRef<string | null>(null)

  useEffect(() => {
    if (!analytics || !pathname || lastTrackedPath.current === pathname) return

    lastTrackedPath.current = pathname
    analytics.page(pathname)
  }, [pathname])

  return null
}
