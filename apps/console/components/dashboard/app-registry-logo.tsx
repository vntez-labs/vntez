"use client"

import { useState } from "react"

function getAppInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0]?.[0] ?? ""}${words[1]?.[0] ?? ""}`.toUpperCase()
  }
  return name.trim().slice(0, 2).toUpperCase() || "AP"
}

export function AppRegistryLogo({
  name,
  url,
  size = "md",
}: {
  name: string
  url?: string | null
  size?: "sm" | "md"
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const dim = size === "sm" ? "size-7 text-[13px]" : "size-8 text-sm"

  if (!url || failedUrl === url) {
    return (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center font-display font-bold tracking-tight text-secondary-foreground ${dim}`}
      >
        {getAppInitials(name)}
      </span>
    )
  }

  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={url}
      alt=""
      aria-hidden="true"
      width={size === "sm" ? 28 : 32}
      height={size === "sm" ? 28 : 32}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      title={name}
      className={`shrink-0 object-cover ${dim}`}
    />
  )
}
