import { NextResponse, type NextRequest } from "next/server";
import { isSameOriginMutation } from "@workspace/auth/csrf";
export function proxy(request: NextRequest) {
  if (!isSameOriginMutation(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  return NextResponse.next();
}
export const config = { matcher: ["/api/:path*"] };
