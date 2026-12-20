import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/admin-guard";
import { getVerifiedIamSession } from "@/lib/iam-session";
import { createClientRequest, getAllClientRequests } from "@/features/apps/server/client-requests";
import { DatabaseConflictError } from "@/features/database/model/errors";

const submissionSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(10).max(2000),
  contact_email: z.string().email(),
  homepage_url: z.string().url().nullable().optional(),
  redirect_uris: z.array(z.string().url()).min(1).max(10),
});

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.authorized) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const { records } = await getAllClientRequests();
    return NextResponse.json({ success: true, requests: records.filter((row) => row.status === "pending") });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load app requests" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getVerifiedIamSession().catch(() => null);
  if (!session) return NextResponse.json({ error: "Sign in is required to submit an application" }, { status: 401 });
  const parsed = submissionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid submission" }, { status: 400 });

  try {
    const input = parsed.data;
    const request = await createClientRequest({
      ...input,
      homepage_url: input.homepage_url || null,
      owner_id: session.user.sub,
      applicant_name: session.user.name,
    });
    return NextResponse.json({ success: true, request }, { status: 201 });
  } catch (error) {
    const conflict = error instanceof DatabaseConflictError;
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to submit application" }, { status: conflict ? 409 : 500 });
  }
}
