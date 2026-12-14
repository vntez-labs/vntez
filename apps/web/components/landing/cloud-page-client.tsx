"use client"

import { useState } from "react"
import Image from "next/image"
import NextLink from "next/link"
import { ArrowUpRight, Check, ChevronRight, Copy, Terminal } from "lucide-react"
import { Link } from "@/i18n/navigation"

const APP_SCOPES = [
  {
    id: "bman-pos",
    name: "BMAN POS",
    audience: "app_bman_pos",
    scopes: ["orders:write", "inventory:read", "receipts:upload"],
    granted: true,
  },
  {
    id: "solotype",
    name: "SoloType",
    audience: "app_solotype",
    scopes: ["profile:read", "sessions:write"],
    granted: true,
  },
  {
    id: "console",
    name: "VNTEZ Console",
    audience: "app_console",
    scopes: ["admin:none"],
    granted: false,
  },
] as const

const JWKS_SNIPPET = `import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL("https://iam.vntez.com/.well-known/jwks.json")
);

export async function verifyVntezToken(token: string) {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: "https://iam.vntez.com",
    audience: "app_your_client_id",
  });
  return payload;
}`

export function CloudPageClient({ isEn }: { isEn: boolean }) {
  const [selectedScopeId, setSelectedScopeId] =
    useState<(typeof APP_SCOPES)[number]["id"]>("bman-pos")
  const [copied, setCopied] = useState(false)

  const activeScope =
    APP_SCOPES.find((a) => a.id === selectedScopeId) ?? APP_SCOPES[0]

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(JWKS_SNIPPET)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <main>
      {/* 1. Cloud Hero */}
      <section
        style={{ backgroundColor: "#070A12", color: "#F5F5F7" }}
        className="w-full cloud-section-surface pt-14 pb-20 sm:pt-20 sm:pb-28"
      >
        <div className="vntez-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 min-w-0 space-y-6">
            <p className="text-xs font-medium text-[#2997FF]">VNTEZ Cloud</p>
            <h1 className="font-display text-[clamp(2.35rem,5vw,4.25rem)] font-semibold tracking-[-0.03em] leading-[1.04] text-white">
              {isEn ? (
                <>
                  Build more.
                  <br />
                  <span className="text-[#2997FF]">Manage less.</span>
                </>
              ) : (
                <>
                  Tập trung xây dựng.
                  <br />
                  <span className="text-[#2997FF]">Đơn giản vận hành.</span>
                </>
              )}
            </h1>
            <p className="text-base sm:text-lg text-[#9CA3AF] leading-relaxed max-w-lg">
              {isEn
                ? "Centralized identity, S3-compatible object storage and runtime observability designed for developers shipping real software."
                : "Hạ tầng định danh tập trung, lưu trữ đối tượng chuẩn S3 và công cụ quan sát ứng dụng dành cho đội ngũ phát triển."}
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <NextLink
                href="/docs"
                className="inline-flex items-center gap-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] px-6 py-3 text-sm font-medium text-white transition-colors"
              >
                <span>{isEn ? "Read Documentation" : "Xem Tài liệu"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </NextLink>
              <a
                href="https://vntez-console.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/[0.08] hover:bg-white/[0.14] px-6 py-3 text-sm font-medium text-white transition-colors"
              >
                <span>VNTEZ Console</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 relative aspect-[16/10] w-full overflow-hidden rounded-3xl">
            <Image
              src="/images/cloud-iam-orbital.webp"
              alt="VNTEZ Cloud"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 48vw"
              className="object-cover object-center [mask-image:radial-gradient(ellipse_90%_90%_at_50%_50%,#000_65%,transparent_100%)]"
            />
          </div>
        </div>
      </section>

      {/* 2. Infrastructure Services */}
      <section className="vntez-container vntez-section-py space-y-16">
        {/* Service 1: VNTEZ IAM */}
        <div
          style={{ backgroundColor: "#0B101B", color: "#F5F5F7" }}
          className="rounded-3xl p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
        >
          <div className="lg:col-span-6 min-w-0 space-y-5">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-medium text-[#2997FF]">VNTEZ IAM</span>
              <span className="text-[#86868B]">·</span>
              <span className="text-emerald-400">
                {isEn ? "Generally available" : "Khả dụng"}
              </span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-white">
              {isEn
                ? "One identity. Isolated per-app permissions."
                : "Một danh tính. Quyền tách biệt cho từng ứng dụng."}
            </h2>
            <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
              {isEn
                ? "OAuth 2.0 PKCE (RFC 7636) and OpenID Connect gateway issuing RS256 JWTs scoped strictly to each client audience."
                : "Cổng xác thực OAuth 2.0 PKCE (RFC 7636) và OpenID Connect phát hành JWT RS256 giới hạn phạm vi quyền riêng cho từng ứng dụng."}
            </p>
            <div className="flex flex-wrap gap-5 text-sm pt-1">
              <a
                href="https://vntez-iam.vercel.app"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#2997FF] hover:underline"
              >
                <span>{isEn ? "Open VNTEZ IAM" : "Truy cập VNTEZ IAM"}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <NextLink
                href="/docs"
                className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-white"
              >
                <span>{isEn ? "IAM Integration Docs" : "Tài liệu tích hợp"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </NextLink>
            </div>
          </div>

          <div className="lg:col-span-6 min-w-0 space-y-3">
            <div className="text-xs text-[#86868B]">
              {isEn
                ? "Select an application to inspect its isolated token scope:"
                : "Chọn ứng dụng để xem phạm vi quyền tách biệt:"}
            </div>
            <div className="space-y-2">
              {APP_SCOPES.map((app) => {
                const active = app.id === selectedScopeId
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedScopeId(app.id)}
                    className={`w-full text-left rounded-2xl px-4 py-3 transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      active
                        ? "bg-white/[0.12] text-white"
                        : "bg-white/[0.04] text-[#A1A1A6] hover:bg-white/[0.08]"
                    }`}
                  >
                    <span className="font-display text-sm font-medium">
                      {app.name}
                    </span>
                    <span
                      className={`text-xs ${
                        app.granted ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {app.granted
                        ? isEn
                          ? "Access granted"
                          : "Được cấp quyền"
                        : isEn
                          ? "No role assigned"
                          : "Chưa cấp vai trò"}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className="rounded-2xl bg-black/30 px-4 py-3 font-mono text-xs text-[#A1A1A6] space-y-1">
              <div>
                aud: <span className="text-white">{activeScope.audience}</span>
              </div>
              <div>
                scopes:{" "}
                <span className="text-[#2997FF]">
                  {activeScope.scopes.join(" · ")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Service 2 & 3: Edge Storage + Workers Hub */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div
            style={{ backgroundColor: "#0B101B", color: "#F5F5F7" }}
            className="lg:col-span-6 min-w-0 rounded-3xl overflow-hidden flex flex-col justify-between"
          >
            <div className="p-8 sm:p-10 space-y-4">
              <div className="flex items-center gap-3 text-xs">
                <span className="font-medium text-[#10B981]">Edge Storage</span>
                <span className="text-[#86868B]">·</span>
                <span className="text-emerald-400">
                  {isEn ? "Generally available" : "Khả dụng"}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-white">
                {isEn ? "Store anything." : "Lưu trữ mọi dữ liệu."}
              </h2>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                {isEn
                  ? "S3-compatible object storage organized by bucket and prefix for product media, invoices and personal documents."
                  : "Lưu trữ đối tượng tương thích chuẩn AWS S3 API, phân tách theo bucket và tiền tố cho hình ảnh, hóa đơn và tài liệu."}
              </p>
              <NextLink
                href="/docs"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#10B981] hover:underline pt-1"
              >
                <span>{isEn ? "S3 Integration Guide" : "Hướng dẫn S3 API"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </NextLink>
            </div>
            <div className="relative aspect-[16/10] w-full">
              <Image
                src="/images/cloud-edge-storage.webp"
                alt="Edge Storage"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-center"
              />
            </div>
          </div>

          <div
            style={{ backgroundColor: "#0B101B", color: "#F5F5F7" }}
            className="lg:col-span-6 min-w-0 rounded-3xl overflow-hidden flex flex-col justify-between"
          >
            <div className="p-8 sm:p-10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-medium text-[#A78BFA]">Workers Hub</span>
                  <span className="text-[#86868B]">·</span>
                  <span className="text-amber-300">
                    {isEn ? "In development" : "Đang phát triển"}
                  </span>
                </div>
                <span className="text-[11px] font-mono text-[#86868B]">
                  {isEn ? "Illustrative preview" : "Dữ liệu minh họa"}
                </span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-white">
                {isEn ? "See everything." : "Quan sát toàn diện."}
              </h2>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                {isEn
                  ? "Centralized runtime error capture, endpoint latency inspection and distributed request traces across ecosystem services."
                  : "Ghi nhận lỗi runtime tập trung, theo dõi độ trễ endpoint và truy vết luồng request giữa các dịch vụ."}
              </p>
              <NextLink
                href="/docs"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#A78BFA] hover:underline pt-1"
              >
                <span>{isEn ? "Telemetry Overview" : "Tài liệu Workers Hub"}</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </NextLink>
            </div>
            <div className="relative aspect-[16/10] w-full">
              <Image
                src="/images/cloud-workers-trace.webp"
                alt="Workers Hub"
                fill
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Developer Experience */}
      <section className="vntez-container pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 min-w-0 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-primary">
              <Terminal className="h-4 w-4" aria-hidden="true" />
              <span>{isEn ? "Developer Experience" : "Trải nghiệm lập trình viên"}</span>
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.025em] text-foreground">
              {isEn
                ? "Verify identity locally via public JWKS."
                : "Xác thực token cục bộ qua JWKS công khai."}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {isEn
                ? "Resource servers validate RS256 access tokens directly against VNTEZ IAM's JWKS endpoint without extra round-trips on every request."
                : "Backend dịch vụ xác thực Access Token RS256 trực tiếp với endpoint JWKS của VNTEZ IAM mà không cần gọi lại máy chủ xác thực ở mỗi request."}
            </p>
            <div className="space-y-2 text-sm text-muted-foreground pt-2">
              <div>
                <span className="font-mono text-xs text-primary mr-2">01</span>
                {isEn ? "Register client in VNTEZ Console" : "Tạo client trong VNTEZ Console"}
              </div>
              <div>
                <span className="font-mono text-xs text-primary mr-2">02</span>
                {isEn ? "Redirect users via OAuth 2.0 PKCE" : "Điều hướng đăng nhập qua OAuth 2.0 PKCE"}
              </div>
              <div>
                <span className="font-mono text-xs text-primary mr-2">03</span>
                {isEn ? "Verify JWT audience and roles in API" : "Xác minh audience và vai trò trong API"}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0 rounded-3xl bg-[#0B101B] text-[#F5F5F7] p-6 sm:p-8 space-y-4 overflow-hidden">
            <div className="flex items-center justify-between text-xs font-mono text-[#86868B]">
              <span>verify-token.ts</span>
              <button
                type="button"
                onClick={copySnippet}
                className="inline-flex items-center gap-1.5 text-[#A1A1A6] hover:text-white cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                    <span>{isEn ? "Copied" : "Đã chép"}</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEn ? "Copy" : "Sao chép"}</span>
                  </>
                )}
              </button>
            </div>
            <pre className="overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-[#E2E8F0]">
              <code>{JWKS_SNIPPET}</code>
            </pre>
          </div>
        </div>
      </section>

      {/* 4. Infrastructure Roadmap (Clearly separated from available services) */}
      <section className="vntez-container pb-24 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
            {isEn ? "Planned Infrastructure" : "Lộ trình hạ tầng mở rộng"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isEn
              ? "Capabilities currently in planning or early development — not yet available for production workloads."
              : "Các hạng mục đang ở giai đoạn nghiên cứu và phát triển, chưa cung cấp chính thức cho vận hành thực tế."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl bg-card p-6 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-foreground">
                Managed Databases
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {isEn
                  ? "Managed relational storage and automated backup workflows."
                  : "Cơ sở dữ liệu quan hệ quản lý tập trung và sao lưu tự động."}
              </p>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {isEn ? "In development" : "Đang phát triển"}
            </span>
          </div>

          <div className="rounded-2xl bg-card p-6 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <h3 className="font-display text-base font-semibold text-foreground">
                Serverless Compute
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {isEn
                  ? "Lightweight worker execution connected directly to IAM and Storage."
                  : "Nền tảng thực thi worker gọn nhẹ kết nối sẵn với IAM và Storage."}
              </p>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {isEn ? "Planned" : "Định hướng"}
            </span>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap items-center gap-4">
          <NextLink
            href="/docs"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            <span>{isEn ? "Start with Docs" : "Bắt đầu với Tài liệu"}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </NextLink>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <span>{isEn ? "Talk to Engineering" : "Trao đổi kỹ thuật"}</span>
          </Link>
        </div>
      </section>
    </main>
  )
}
