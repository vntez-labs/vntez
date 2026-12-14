import { NextResponse, type NextRequest } from "next/server"
import createIntlMiddleware from "next-intl/middleware"
import { isSameOriginMutation } from "@workspace/auth/csrf"
import { routing } from "./i18n/routing"

const handleI18nRouting = createIntlMiddleware(routing)

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname.startsWith("/api/")) {
    if (!isSameOriginMutation(request)) {
      return NextResponse.json({ error: "Forbidden origin" }, { status: 403 })
    }
    return NextResponse.next()
  }

  if (
    pathname.startsWith("/auth/") ||
    pathname.startsWith("/docs") ||
    pathname.startsWith("/legal") ||
    pathname.startsWith("/domains") ||
    pathname === "/opengraph-image" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/manifest.webmanifest"
  ) {
    return NextResponse.next()
  }

  return handleI18nRouting(request)
}

export const config = {
  matcher: ["/((?!_next|_vercel|.*\\..*).*)"],
}
