"use client"

import { useState } from "react"
import { ChevronRight, Lock, ShieldCheck, Users } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import Image from "next/image"

type IamTab = "console" | "sso" | "rbac"

export function ShowcaseIam() {
  const [tab, setTab] = useState<IamTab>("console")
  const reduceMotion = useReducedMotion()

  return (
    <section
      id="products"
      className="w-full bg-[#0A0E17] text-[#F5F5F7] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-6">
        <motion.div
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.45 }}
          className="text-center max-w-2xl mx-auto space-y-3"
        >
          <p className="font-mono text-xs tracking-[0.1em] uppercase text-[#2997FF]">
            VNTEZ IAM
          </p>
          <h2 className="font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold tracking-[-0.025em] leading-[1.1] text-balance">
            Một danh tính. Toàn bộ hệ sinh thái.
          </h2>
          <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
            Xác thực OAuth 2.0 PKCE và phân quyền tập trung theo từng ứng dụng.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
            {(
              [
                { id: "console", label: "Giao diện Console" },
                { id: "sso", label: "Luồng SSO PKCE" },
                { id: "rbac", label: "Cô lập quyền RBAC" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  tab === item.id
                    ? "bg-[#2997FF] text-white"
                    : "bg-white/[0.08] text-[#D1D5DB] hover:bg-white/[0.14]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Product Presentation Frame */}
        <div className="mt-12 rounded-2xl border border-white/[0.1] bg-[#111827]/90 overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 sm:px-6 py-3">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            </div>
            <span className="font-mono text-[11px] text-[#9CA3AF]">
              {tab === "console"
                ? "console.vntez.com"
                : tab === "sso"
                  ? "iam.vntez.com/oauth/authorize"
                  : "iam.vntez.com/oauth/userinfo"}
            </span>
            <a
              href="https://vntez-docs.vercel.app/en/docs/cloud/vntez-iam"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-xs text-[#2997FF] hover:underline"
            >
              <span>Tài liệu</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </a>
          </div>

          {tab === "console" && (
            <div className="relative aspect-[16/9] w-full bg-[#0A0E17]">
              <Image
                src="/images/console-showcase.webp"
                alt="Giao diện VNTEZ Console quản trị định danh và hạ tầng"
                fill
                sizes="(max-width: 1152px) 100vw, 1152px"
                className="object-cover object-top"
              />
            </div>
          )}

          {tab === "sso" && (
            <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-5 space-y-2">
                <Lock className="h-5 w-5 text-[#2997FF]" />
                <h3 className="font-display text-sm font-semibold">
                  1. PKCE Code Challenge
                </h3>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  Trình duyệt sinh <code className="font-mono">code_verifier</code> và gửi băm SHA-256 tới <code className="font-mono">/oauth/authorize</code>.
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-5 space-y-2">
                <ShieldCheck className="h-5 w-5 text-[#2997FF]" />
                <h3 className="font-display text-sm font-semibold">
                  2. Đổi Token một lần
                </h3>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  <code className="font-mono">/oauth/token</code> xác minh verifier, thu hồi authorization code tức thì và cấp JWT RS256.
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.04] border border-white/[0.08] p-5 space-y-2">
                <Users className="h-5 w-5 text-[#2997FF]" />
                <h3 className="font-display text-sm font-semibold">
                  3. Verify Local qua JWKS
                </h3>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">
                  Ứng dụng vệ tinh xác thực chữ ký token trực tiếp qua <code className="font-mono">/.well-known/jwks.json</code>.
                </p>
              </div>
            </div>
          )}

          {tab === "rbac" && (
            <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center text-left">
              <div className="space-y-3">
                <h3 className="font-display text-lg font-semibold">
                  Phân quyền cô lập theo từng Audience
                </h3>
                <p className="text-sm text-[#9CA3AF] leading-relaxed">
                  Mỗi Access Token gắn chặt với <code className="font-mono text-white">aud</code> của ứng dụng yêu cầu. Vai trò và quyền hạn của <code className="font-mono">bman-pos</code> hoàn toàn tách biệt với <code className="font-mono">solotype</code>.
                </p>
              </div>
              <pre className="rounded-xl bg-black/50 border border-white/[0.08] p-4 font-mono text-xs text-[#E5E7EB] overflow-x-auto leading-relaxed">
{`{
  "sub": "usr_94e21a8c",
  "aud": "bman-pos",
  "roles": ["store_manager"],
  "permissions": ["orders:write", "inventory:read"]
}`}
              </pre>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
