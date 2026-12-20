"use client"

import { useState } from "react"
import { useWebCopy } from "@/i18n/copy-client"
import { Link } from "@/i18n/navigation"
import { formatWebCopy } from "@/i18n/copy"
import { CONTACT_DETAILS } from "@/features/contact/data/contact-config"
import { InquiryInput, InquirySelect } from "./project-inquiry-fields"

export function ProjectInquiryForm() {
  const { copy } = useWebCopy()

  const [name, setName] = useState("")
  const [company, setCompany] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [category, setCategory] = useState("custom-web")
  const [description, setDescription] = useState("")
  const [budget, setBudget] = useState("")
  const [timeline, setTimeline] = useState("")
  const [preferredContact, setPreferredContact] = useState("zalo")
  const [website, setWebsite] = useState("")

  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "unconfigured" | "error">("idle")
  const [errorMsg, setErrorMsg] = useState("")

  const categories = [
    { value: "custom-web", label: copy("Custom Web Development") },
    { value: "mobile-app", label: copy("Mobile Application Development") },
    { value: "enterprise", label: copy("Enterprise Software") },
    { value: "integration", label: copy("System & IAM Integration") },
    { value: "architecture", label: copy("Architecture Consulting") },
    { value: "support", label: copy("Maintenance & Technical Support") },
  ]

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(`[VNTEZ Inquiry] ${category} — ${name}`)
    const body = encodeURIComponent(
      `Name: ${name}\nCompany: ${company || "-"}\nEmail: ${email}\nPhone: ${phone || "-"}\nCategory: ${category}\nPreferred: ${preferredContact}\nBudget: ${budget || "-"}\nTimeline: ${timeline || "-"}\n\nDescription:\n${description}`
    )
    return `mailto:${CONTACT_DETAILS.email}?subject=${subject}&body=${body}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg("")

    if (!name.trim() || !email.trim() || description.trim().length < 15) {
      setStatus("error")
      setErrorMsg(
        copy("Please enter your name, a valid email, and at least 15 characters describing your project.")
      )
      return
    }

    setStatus("submitting")
    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          company,
          email,
          phone,
          category,
          description,
          budget,
          timeline,
          preferredContact,
          website,
        }),
      })

      if (res.ok) {
        setStatus("sent")
        return
      }
      if (res.status === 501) {
        setStatus("unconfigured")
        return
      }
      setStatus("error")
      setErrorMsg(
        copy("Unable to validate your submission. Please check the fields and try again.")
      )
    } catch {
      setStatus("error")
      setErrorMsg(
        copy("Network error while submitting. You can reach us directly via Zalo or Email below.")
      )
    }
  }

  const inputClass =
    "w-full h-11 rounded-xl bg-background border border-border/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl bg-card p-6 sm:p-10 space-y-6" noValidate>
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
          {copy("Project Inquiry")}
        </h2>
        <p className="text-sm text-muted-foreground">
          {copy("Share your scope and preferred contact channel so we can respond accurately.")}
        </p>
      </div>

      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <InquiryInput id="inq-name" label={copy("Full name *")} value={name} onChange={setName} inputClass={inputClass} required placeholder={copy("Nguyen Van A")} />
        <InquiryInput id="inq-company" label={copy("Company (optional)")} value={company} onChange={setCompany} inputClass={inputClass} />
        <InquiryInput id="inq-email" label="Email *" value={email} onChange={setEmail} inputClass={inputClass} type="email" required placeholder="name@company.com" />
        <InquiryInput id="inq-phone" label={copy("Phone / Zalo (optional)")} value={phone} onChange={setPhone} inputClass={inputClass} type="tel" />
        <InquirySelect id="inq-category" label={copy("Project category *")} value={category} onChange={setCategory} inputClass={inputClass} options={categories} />
        <InquirySelect id="inq-preferred" label={copy("Preferred contact method")} value={preferredContact} onChange={setPreferredContact} inputClass={inputClass} options={[
          { value: "zalo", label: "Zalo (0335574737)" },
          { value: "email", label: "Email" },
          { value: "phone", label: copy("Phone") },
          { value: "facebook", label: "Facebook" },
        ]} />
        <InquiryInput id="inq-budget" label={copy("Estimated budget (optional)")} value={budget} onChange={setBudget} inputClass={inputClass} />
        <InquiryInput id="inq-timeline" label={copy("Expected timeline (optional)")} value={timeline} onChange={setTimeline} inputClass={inputClass} />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground" htmlFor="inq-desc">
          {copy("Project description *")}
        </label>
        <textarea
          id="inq-desc"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            copy("Briefly describe your goals, current systems, or timeline...")
          }
          className="w-full rounded-xl bg-background border border-border/70 p-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
        />
      </div>

      {status === "error" && (
        <div className="rounded-xl bg-destructive/10 text-destructive px-4 py-3 text-xs">
          {errorMsg}
        </div>
      )}

      {status === "sent" && (
        <div className="rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 px-4 py-3 text-xs">
          {copy("Your inquiry has been delivered. We will follow up via your preferred channel.")}
        </div>
      )}

      {status === "unconfigured" && (
        <div className="rounded-xl bg-amber-500/10 text-foreground px-4 py-3.5 text-xs space-y-2.5">
          <p className="leading-relaxed">
            {copy("Automated email/webhook delivery is not configured on this deployment yet, so your message was not transmitted automatically. Please send it directly via Email or Zalo below:")}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildMailtoHref()}
              className="inline-flex items-center rounded-full bg-primary text-primary-foreground px-4 py-2 font-medium"
            >
              {formatWebCopy(copy, "Send via Email ({email})", { email: CONTACT_DETAILS.email })}
            </a>
            <a
              href={CONTACT_DETAILS.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center rounded-full bg-background border border-border px-4 py-2 font-medium"
            >
              Zalo ({CONTACT_DETAILS.phone})
            </a>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <p className="text-xs text-muted-foreground">
          {copy("Information is handled under our ")}
          <Link href="/privacy" className="text-primary hover:underline">
            {copy("Privacy Policy")}
          </Link>
          .
        </p>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center rounded-full bg-primary px-7 h-11 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-60"
        >
          {status === "submitting"
            ? copy("Sending...")
            : copy("Submit Inquiry")}
        </button>
      </div>
    </form>
  )
}
