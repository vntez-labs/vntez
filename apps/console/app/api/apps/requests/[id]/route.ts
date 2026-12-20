import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/admin-guard";
import { approveClientRequest, declineClientRequest } from "@/features/apps/server/client-requests";
import { DatabaseConflictError } from "@/features/database/model/errors";

interface RouteParams {
  params: Promise<{ id: string }>;
}

const reviewSchema = z.object({ status: z.enum(["active", "rejected"]) });

export async function PATCH(req: Request, { params }: RouteParams) {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { id } = await params;
  const parsed = reviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Status must be active or rejected" }, { status: 400 });

  try {
    if (parsed.data.status === "active") {
      const result = await approveClientRequest(id, auth.user.sub);
      return NextResponse.json({ success: true, ...result });
    }
    const request = await declineClientRequest(id, auth.user.sub);
    return NextResponse.json({ success: true, request });
  } catch (error) {
    const conflict = error instanceof DatabaseConflictError;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Application review failed" }, { status: conflict ? 409 : 500 });
  }
}
