"use client"

import { useState } from "react"
import { useLocale } from "next-intl"
import { Link } from "@/i18n/navigation"
import { CONTACT_DETAILS } from "@/lib/contact-config"

export function ProjectInquiryForm() {
  const locale = useLocale()
  const isEn = locale === "en"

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

  const categories = isEn
    ? [
        { value: "custom-web", label: "Custom Web Development" },
        { value: "mobile-app", label: "Mobile Application Development" },
        { value: "enterprise", label: "Enterprise Software" },
        { value: "integration", label: "System & IAM Integration" },
        { value: "architecture", label: "Architecture Consulting" },
        { value: "support", label: "Maintenance & Technical Support" },
      ]
    : [
        { value: "custom-web", label: "Phát triển Web theo yêu cầu" },
        { value: "mobile-app", label: "Phát triển ứng dụng Mobile" },
        { value: "enterprise", label: "Phần mềm doanh nghiệp" },
        { value: "integration", label: "Tích hợp hệ thống & IAM" },
        { value: "architecture", label: "Tư vấn kiến trúc hệ thống" },
        { value: "support", label: "Bảo trì & Hỗ trợ kỹ thuật" },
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
        isEn
          ? "Please enter your name, a valid email, and at least 15 characters describing your project."
          : "Vui lòng nhập họ tên, email hợp lệ và mô tả dự án tối thiểu 15 ký tự."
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
        isEn
          ? "Unable to validate your submission. Please check the fields and try again."
          : "Thông tin chưa hợp lệ. Vui lòng kiểm tra lại các trường bắt buộc."
      )
    } catch {
      setStatus("error")
      setErrorMsg(
        isEn
          ? "Network error while submitting. You can reach us directly via Zalo or Email below."
          : "Lỗi kết nối khi gửi. Bạn có thể liên hệ trực tiếp qua Zalo hoặc Email bên dưới."
      )
    }
  }

  const inputClass =
    "w-full h-11 rounded-xl bg-background border border-border/70 px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl bg-card p-6 sm:p-10 space-y-6" noValidate>
      <div className="space-y-1.5">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
          {isEn ? "Project Inquiry" : "Gửi yêu cầu trao đổi dự án"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isEn
            ? "Share your scope and preferred contact channel so we can respond accurately."
            : "Chia sẻ bài toán và kênh liên hệ thuận tiện để VNTEZ phản hồi trực tiếp."}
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
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-name">
            {isEn ? "Full name *" : "Họ và tên *"}
          </label>
          <input
            id="inq-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isEn ? "Nguyen Van A" : "Nguyễn Văn A"}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-company">
            {isEn ? "Company (optional)" : "Đơn vị / Công ty (tuỳ chọn)"}
          </label>
          <input
            id="inq-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-email">
            Email *
          </label>
          <input
            id="inq-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-phone">
            {isEn ? "Phone / Zalo (optional)" : "Số điện thoại / Zalo (tuỳ chọn)"}
          </label>
          <input
            id="inq-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-category">
            {isEn ? "Project category *" : "Nhóm dịch vụ *"}
          </label>
          <select
            id="inq-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-preferred">
            {isEn ? "Preferred contact method" : "Kênh phản hồi ưu tiên"}
          </label>
          <select
            id="inq-preferred"
            value={preferredContact}
            onChange={(e) => setPreferredContact(e.target.value)}
            className={inputClass}
          >
            <option value="zalo">Zalo (0335574737)</option>
            <option value="email">Email</option>
            <option value="phone">{isEn ? "Phone" : "Điện thoại"}</option>
            <option value="facebook">Facebook</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-budget">
            {isEn ? "Estimated budget (optional)" : "Ngân sách dự kiến (tuỳ chọn)"}
          </label>
          <input
            id="inq-budget"
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-foreground" htmlFor="inq-timeline">
            {isEn ? "Expected timeline (optional)" : "Thời gian dự kiến (tuỳ chọn)"}
          </label>
          <input
            id="inq-timeline"
            type="text"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground" htmlFor="inq-desc">
          {isEn ? "Project description *" : "Mô tả bài toán / yêu cầu *"}
        </label>
        <textarea
          id="inq-desc"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={
            isEn
              ? "Briefly describe your goals, current systems, or timeline..."
              : "Mô tả ngắn gọn mục tiêu, hệ thống hiện có hoặc phạm vi cần triển khai..."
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
          {isEn
            ? "Your inquiry has been delivered. We will follow up via your preferred channel."
            : "Yêu cầu của bạn đã được tiếp nhận. VNTEZ sẽ phản hồi qua kênh bạn đã chọn."}
        </div>
      )}

      {status === "unconfigured" && (
        <div className="rounded-xl bg-amber-500/10 text-foreground px-4 py-3.5 text-xs space-y-2.5">
          <p className="leading-relaxed">
            {isEn
              ? "Automated email/webhook delivery is not configured on this deployment yet, so your message was not transmitted automatically. Please send it directly via Email or Zalo below:"
              : "Hệ thống gửi email/webhook tự động chưa được cấu hình trên môi trường này nên yêu cầu chưa được gửi đi. Vui lòng gửi trực tiếp qua Email hoặc Zalo bên dưới:"}
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={buildMailtoHref()}
              className="inline-flex items-center rounded-full bg-primary text-primary-foreground px-4 py-2 font-medium"
            >
              {isEn ? `Send via Email (${CONTACT_DETAILS.email})` : `Gửi qua Email (${CONTACT_DETAILS.email})`}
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
          {isEn ? "Information is handled under our " : "Thông tin được xử lý theo "}
          <Link href="/privacy" className="text-primary hover:underline">
            {isEn ? "Privacy Policy" : "Chính sách bảo mật"}
          </Link>
          .
        </p>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center rounded-full bg-primary px-7 h-11 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors cursor-pointer disabled:opacity-60"
        >
          {status === "submitting"
            ? isEn
              ? "Sending..."
              : "Đang gửi..."
            : isEn
              ? "Submit Inquiry"
              : "Gửi yêu cầu"}
        </button>
      </div>
    </form>
  )
}
