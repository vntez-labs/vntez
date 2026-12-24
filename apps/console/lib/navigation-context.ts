export function getApplicationIdFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/apps\/([^/]+)(?:\/|$)/)
  const encodedId = match?.[1]
  if (!encodedId || encodedId === "editor") return null
  try {
    return decodeURIComponent(encodedId)
  } catch {
    return encodedId
  }
}

export function getApplicationWorkspaceTab(pathname: string, appId: string): string {
  const basePath = `/apps/${encodeURIComponent(appId)}`
  const suffix = pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length + 1) : ""
  return suffix.split("/")[0] || "general"
}
