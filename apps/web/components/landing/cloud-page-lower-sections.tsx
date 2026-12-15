import NextLink from "next/link"
import { Check, ChevronRight, Copy, Terminal } from "lucide-react"
import { Link } from "@/i18n/navigation"

export const JWKS_SNIPPET = `import { createRemoteJWKSet, jwtVerify } from "jose";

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

export function CloudDeveloperExperience({
  isEn,
  copied,
  onCopy,
}: {
  isEn: boolean
  copied: boolean
  onCopy: () => void
}) {
  return (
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
            <div><span className="font-mono text-xs text-primary mr-2">01</span>{isEn ? "Register client in VNTEZ Console" : "Tạo client trong VNTEZ Console"}</div>
            <div><span className="font-mono text-xs text-primary mr-2">02</span>{isEn ? "Redirect users via OAuth 2.0 PKCE" : "Điều hướng đăng nhập qua OAuth 2.0 PKCE"}</div>
            <div><span className="font-mono text-xs text-primary mr-2">03</span>{isEn ? "Verify JWT audience and roles in API" : "Xác minh audience và vai trò trong API"}</div>
          </div>
        </div>

        <div className="lg:col-span-7 min-w-0 rounded-3xl bg-[#0B101B] text-[#F5F5F7] p-6 sm:p-8 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between text-xs font-mono text-[#86868B]">
            <span>verify-token.ts</span>
            <button type="button" onClick={onCopy} className="inline-flex items-center gap-1.5 text-[#A1A1A6] hover:text-white cursor-pointer">
              {copied ? (
                <><Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /><span>{isEn ? "Copied" : "Đã chép"}</span></>
              ) : (
                <><Copy className="h-3.5 w-3.5" aria-hidden="true" /><span>{isEn ? "Copy" : "Sao chép"}</span></>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto text-xs sm:text-sm font-mono leading-relaxed text-[#E2E8F0]">
            <code>{JWKS_SNIPPET}</code>
          </pre>
        </div>
      </div>
    </section>
  )
}

export function CloudInfrastructureRoadmap({ isEn }: { isEn: boolean }) {
  return (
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
            <h3 className="font-display text-base font-semibold text-foreground">Managed Databases</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isEn ? "Managed relational storage and automated backup workflows." : "Cơ sở dữ liệu quan hệ quản lý tập trung và sao lưu tự động."}
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">{isEn ? "In development" : "Đang phát triển"}</span>
        </div>

        <div className="rounded-2xl bg-card p-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-semibold text-foreground">Serverless Compute</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {isEn ? "Lightweight worker execution connected directly to IAM and Storage." : "Nền tảng thực thi worker gọn nhẹ kết nối sẵn với IAM và Storage."}
            </p>
          </div>
          <span className="shrink-0 text-xs text-muted-foreground">{isEn ? "Planned" : "Định hướng"}</span>
        </div>
      </div>

      <div className="pt-4 flex flex-wrap items-center gap-4">
        <NextLink href="/docs" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors">
          <span>{isEn ? "Start with Docs" : "Bắt đầu với Tài liệu"}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </NextLink>
        <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-card px-6 py-3 text-sm font-medium text-foreground hover:bg-muted transition-colors">
          <span>{isEn ? "Talk to Engineering" : "Trao đổi kỹ thuật"}</span>
        </Link>
      </div>
    </section>
  )
}
