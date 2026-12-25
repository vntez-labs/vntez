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
  const dim = size === "sm" ? "size-7 text-[11px]" : "size-8 text-xs"

  if (!url || failedUrl === url) {
    return (
      <span
        aria-hidden="true"
        className={`flex shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 font-display font-bold tracking-tight text-primary ${dim}`}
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
      className={`shrink-0 rounded-lg border border-border/60 object-cover ${dim}`}
    />
  )
}
