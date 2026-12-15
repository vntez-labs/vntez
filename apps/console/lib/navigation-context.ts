export function getApplicationIdFromPathname(pathname: string): string | null {
  const match = pathname.match(/^\/apps\/([^/]+)\/?$/)
  const encodedId = match?.[1]
  if (!encodedId || encodedId === "editor") return null
  try {
    return decodeURIComponent(encodedId)
  } catch {
    return encodedId
  }
}
