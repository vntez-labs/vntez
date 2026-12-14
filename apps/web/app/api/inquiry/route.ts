import { NextResponse } from "next/server"

interface InquiryPayload {
  name?: string
  company?: string
  email?: string
  phone?: string
  category?: string
  description?: string
  budget?: string
  timeline?: string
  preferredContact?: string
  website?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as InquiryPayload

    // Honeypot check
    if (body.website && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true, mode: "filtered" })
    }

    const name = (body.name ?? "").trim()
    const email = (body.email ?? "").trim()
    const category = (body.category ?? "").trim()
    const description = (body.description ?? "").trim()

    if (!name || !EMAIL_RE.test(email) || !category || description.length < 15) {
      return NextResponse.json(
        { ok: false, error: "validation_failed" },
        { status: 400 }
      )
    }

    const webhookUrl = process.env.VNTEZ_INQUIRY_WEBHOOK_URL?.trim()
    if (webhookUrl) {
      const upstream = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company: (body.company ?? "").trim(),
          email,
          phone: (body.phone ?? "").trim(),
          category,
          description,
          budget: (body.budget ?? "").trim(),
          timeline: (body.timeline ?? "").trim(),
          preferredContact: (body.preferredContact ?? "email").trim(),
          submittedAt: new Date().toISOString(),
        }),
      })

      if (upstream.ok) {
        return NextResponse.json({ ok: true, mode: "webhook" })
      }
      return NextResponse.json(
        { ok: false, error: "upstream_failed" },
        { status: 502 }
      )
    }

    // Honest unavailable state when no submission backend is configured
    return NextResponse.json(
      { ok: false, mode: "unconfigured" },
      { status: 501 }
    )
  } catch {
    return NextResponse.json(
      { ok: false, error: "bad_request" },
      { status: 400 }
    )
  }
}
