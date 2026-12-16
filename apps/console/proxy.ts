import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginMutation } from "@workspace/auth/csrf";

export function proxy(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  const { pathname } = request.nextUrl;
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
