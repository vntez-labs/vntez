"use client"

import { useState } from "react"
import { ChevronDown, ChevronRight } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

const SECURITY_PROOFS = [
  {
    code: "RFC 7636 · OIDC",
    title: "PKCE S256 & Xác thực JWKS công khai",
    desc: "Không lưu client secret tĩnh ở trình duyệt. Chữ ký JWT RS256 có thể kiểm chứng độc lập qua endpoint /.well-known/jwks.json.",
    proof: "GET https://vntez-iam.vercel.app/.well-known/jwks.json → { keys: [{ kty: \"RSA\", alg: \"RS256\", use: \"sig\" }] }",
  },
  {
    code: "ZERO-TRUST RBAC",
    title: "Cô lập quyền hạn theo từng ứng dụng",
    desc: "Mỗi Access Token gắn chặt với audience (app_id) riêng biệt. Quyền hạn của app này không thể dùng để truy cập dữ liệu của app khác.",
    proof: "jwtVerify(token, JWKS, { issuer: \"https://vntez-iam.vercel.app\", audience: \"your-app-id\" })",
  },
  {
    code: "AUDIT TRAIL",
    title: "Nhật ký truy vết & Cảnh báo bất thường",
    desc: "Mọi phiên đăng nhập, cấp token, phân quyền và lỗi hệ thống đều được ghi nhận đầy đủ để phục vụ kiểm tra và xử lý sự cố.",
    proof: "audit_logs: { actor_id, app_id, action: \"token.issued\", ip_hash, timestamp }",
  },
  {
    code: "MINH BẠCH PHÁP LÝ",
    title: "Công khai Điều khoản, Bảo mật & SLA",
    desc: "Toàn bộ chính sách xử lý dữ liệu, quyền xóa/xuất dữ liệu và cam kết vận hành được công bố rõ ràng tại cổng pháp lý của VNTEZ.",
    proof: "legal.vntez.com/privacy · legal.vntez.com/terms · legal.vntez.com/sla",
  },
]

const LEGAL_URL =
  process.env.NEXT_PUBLIC_LEGAL_URL || "https://vntez-legal.vercel.app"

export function SecurityProof() {
  const [openCode, setOpenCode] = useState<string | null>("RFC 7636 · OIDC")

  return (
    <section className="mx-auto max-w-6xl px-6 py-20 sm:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div className="max-w-2xl space-y-2.5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground leading-[1.12]">
            Minh chứng an toàn &amp; Tiêu chuẩn kỹ thuật.
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            Bảo mật được kiểm chứng bằng chuẩn giao thức mở, nhật ký truy vết
            minh bạch và cấu trúc cô lập dữ liệu ngay từ thiết kế.
          </p>
        </div>

        <a
          href={`${LEGAL_URL}/privacy`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-sm font-normal text-primary hover:underline underline-offset-4 shrink-0"
        >
          <span>Xem chính sách bảo mật</span>
          <ChevronRight className="h-4 w-4" />
        </a>
      </div>

      <div className="divide-y divide-border border-y border-border">
        {SECURITY_PROOFS.map((item) => {
          const isOpen = openCode === item.code
          return (
            <div key={item.code} className="py-5">
              <button
                type="button"
                onClick={() => setOpenCode(isOpen ? null : item.code)}
                className="w-full text-left grid grid-cols-1 md:grid-cols-[180px_260px_1fr_24px] gap-2 md:gap-6 items-baseline cursor-pointer group"
              >
                <span className="font-mono text-xs text-muted-foreground">
                  {item.code}
                </span>
                <h3 className="font-display text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
                <ChevronDown
                  className={`hidden md:block h-4 w-4 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180 text-primary" : ""
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 md:ml-[180px] md:pl-6">
                      <code className="block rounded-xl bg-card px-4 py-2.5 font-mono text-xs text-primary overflow-x-auto">
                        {item.proof}
                      </code>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </section>
  )
}
