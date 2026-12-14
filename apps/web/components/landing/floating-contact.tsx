"use client"

import { useEffect, useRef, useState } from "react"
import { Mail, MessageCircle, Phone, Send, Sparkles, X } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Link } from "@/i18n/navigation"
import {
  getConfiguredContactChannels,
  type ContactChannel,
} from "@/lib/contact-config"
import { FacebookBrandLogo, ZaloBrandLogo } from "@/components/landing/brand-icons"

function ChannelIcon({ id }: { id: ContactChannel["id"] }) {
  switch (id) {
    case "zalo":
      return <ZaloBrandLogo className="h-6 w-6" />
    case "facebook":
      return <FacebookBrandLogo className="h-6 w-6" />
    case "phone":
      return <Phone className="h-4 w-4 text-primary" />
    case "email":
      return <Mail className="h-4 w-4 text-primary" />
  }
}

interface ChatMsg {
  role: "assistant" | "user"
  text: string
}

export function FloatingContact() {
  const t = useTranslations("Contact")
  const locale = useLocale()
  const isEn = locale === "en"
  const channels = getConfiguredContactChannels()

  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"channels" | "ai">("channels")
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "assistant",
      text: isEn
        ? "Hi! I'm the VNTEZ Guided Assistant. Ask about VNTEZ Cloud, BMAN POS, Products, Services, or contact channels."
        : "Xin chào! Tôi là trợ lý hướng dẫn VNTEZ. Bạn có thể hỏi về VNTEZ Cloud, BMAN POS, Sản phẩm, Dịch vụ hoặc kênh liên hệ.",
    },
  ])

  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [open])

  const sendMessage = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim()
    if (!query || sending) return
    setMessages((prev) => [...prev, { role: "user", text: query }])
    if (!textOverride) setInput("")
    setSending(true)
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: query, locale }),
      })
      const data = (await res.json()) as { reply?: string; error?: string }
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text:
            data.reply ??
            data.error ??
            (isEn ? "Unable to respond right now." : "Hiện chưa thể phản hồi."),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: isEn
            ? "Connection error. Please reach us directly via Zalo 0335574737."
            : "Lỗi kết nối. Bạn có thể nhắn trực tiếp qua Zalo 0335574737.",
        },
      ])
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50 pb-[env(safe-area-inset-bottom)]"
    >
      <div
        role="dialog"
        aria-label={t("floatingTitle")}
        aria-hidden={!open}
        className={`fixed sm:absolute inset-x-4 bottom-22 sm:inset-x-auto sm:right-0 sm:bottom-16 sm:w-88 rounded-2xl bg-popover border border-border p-3.5 shadow-lg transition-all duration-200 origin-bottom-right ${
          open
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-2 pointer-events-none"
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border/50">
          <div>
            <div className="font-display text-sm font-semibold text-foreground">
              {t("floatingTitle")}
            </div>
            <p className="text-[11px] text-muted-foreground">
              {tab === "ai"
                ? isEn
                  ? "VNTEZ Guided Assistant"
                  : "Trợ lý hướng dẫn VNTEZ"
                : t("floatingSubtitle")}
            </p>
          </div>

          <div className="inline-flex rounded-full bg-card p-0.5 text-[11px]">
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => setTab("channels")}
              className={`rounded-full px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                tab === "channels"
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isEn ? "Contact" : "Liên hệ"}
            </button>
            <button
              type="button"
              tabIndex={open ? 0 : -1}
              onClick={() => setTab("ai")}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                tab === "ai"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>AI</span>
            </button>
          </div>
        </div>

        {tab === "channels" ? (
          <div className="space-y-1 pt-2">
            {channels.map((ch) => (
              <a
                key={ch.id}
                href={ch.href}
                target={ch.external ? "_blank" : undefined}
                rel={ch.external ? "noreferrer" : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-card transition-colors"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card">
                  <ChannelIcon id={ch.id} />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-foreground">
                    {ch.id === "phone" && !isEn ? "Điện thoại" : ch.label}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">
                    {ch.description}
                  </div>
                </div>
              </a>
            ))}
              <Link
                href="/services#inquiry"
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className="mt-2 flex items-center justify-center rounded-xl bg-primary/10 px-3 py-2 text-xs font-medium text-primary hover:bg-primary/15 transition-colors"
              >
                {isEn ? "Start a Project Inquiry →" : "Gửi yêu cầu dự án →"}
              </Link>
          </div>
        ) : (
          <div className="pt-2.5 space-y-2.5">
            <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                    m.role === "user"
                      ? "bg-primary text-primary-foreground ml-6"
                      : "bg-card text-foreground mr-4"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(isEn
                ? ["VNTEZ IAM", "BMAN POS", "Services"]
                : ["VNTEZ IAM", "BMAN POS", "Dịch vụ"]
              ).map((chip) => (
                <button
                  key={chip}
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => sendMessage(chip)}
                  className="rounded-full bg-card px-2.5 py-1 text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                sendMessage()
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                tabIndex={open ? 0 : -1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isEn ? "Ask about VNTEZ..." : "Hỏi về sản phẩm, dịch vụ..."}
                className="flex-1 h-9 rounded-xl bg-card px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                tabIndex={open ? 0 : -1}
                aria-label={isEn ? "Send message" : "Gửi tin nhắn"}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </div>
        )}
      </div>

      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? t("floatingClose") : t("floatingOpen")}
        aria-expanded={open}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md hover:bg-primary/90 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
