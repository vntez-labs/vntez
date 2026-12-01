import { NextResponse } from "next/server";
import { getServerSession } from "@workspace/auth/server";
export async function GET() {
  const { user } = await getServerSession();
  return NextResponse.json({ authenticated: !!user, user }, {
    status: user ? 200 : 401, headers: { "Cache-Control": "no-store" },
  });
}
