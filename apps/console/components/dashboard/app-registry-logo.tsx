"use client"

import { useState } from "react"
import { AppWindow } from "lucide-react"

export function AppRegistryLogo({
  name,
  url,
}: {
  name: string
  url?: string | null
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  if (!url || failedUrl === url)
    return (
      <span className="console-app-logo" aria-hidden="true">
        <AppWindow size={17} />
      </span>
    )
  // Existing registry images can be remote; keep their source and handle failures locally.
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      className="console-app-logo"
      src={url}
      alt=""
      aria-hidden="true"
      width={34}
      height={34}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      title={name}
    />
  )
}
