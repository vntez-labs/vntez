import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginMutation } from "@workspace/auth/csrf";
import { COOKIE_NAMES } from "@workspace/auth/cookies";

// Paths that bypass auth checks
const PUBLIC_PATHS = [
  "/login",
  "/auth/callback",
  "/api/auth/login",
  "/api/auth/me",
  "/api/auth/logout",
  "/favicon.svg",
  "/apple-touch-icon.png",
  "/logo.png",
];

export function proxy(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const { pathname, search } = request.nextUrl;
  // API handlers perform verified identity and authorization checks themselves.
  if (pathname.startsWith("/api/")) return NextResponse.next();

  // 1. Allow Next.js static files and internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const isPublicPath = PUBLIC_PATHS.some((path) => pathname.startsWith(path));
  const token = request.cookies.get(COOKIE_NAMES.BROWSER_SESSION)?.value;
  // Presence is a navigation hint only; never an authorization decision.
  const hasSessionCookie = Boolean(token);

  if (!hasSessionCookie && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    if (pathname !== "/") {
      loginUrl.searchParams.set("redirect", `${pathname}${search}`);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.svg (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.svg).*)",
  ],
};
