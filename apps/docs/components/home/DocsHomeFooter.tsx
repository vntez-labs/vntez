import Link from "next/link";
import { withLocale } from "@/lib/i18n";

export function DocsHomeFooter({ locale, isVi }: { locale: string; isVi: boolean }) {
  return (
      <footer className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 pt-14 mt-8 border-t border-fd-border">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="font-semibold text-fd-foreground mb-3">
              {isVi ? "API & Đặc tả" : "API & Specifications"}
            </div>
            <ul className="space-y-2 text-fd-secondary-foreground">
              <li>
                <Link href={withLocale("/api-reference", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Tài liệu API tương tác" : "Interactive API Reference"}
                </Link>
              </li>
              <li>
                <a href="/openapi/vntez-iam.openapi.json" download className="font-mono text-xs hover:text-fd-foreground">
                  vntez-iam.openapi.json
                </a>
              </li>
              <li>
                <a href="/openapi/edge-storage.openapi.json" download className="font-mono text-xs hover:text-fd-foreground">
                  edge-storage.openapi.json
                </a>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-fd-foreground mb-3">
              {isVi ? "Hướng dẫn & Kiến trúc" : "Guides & Architecture"}
            </div>
            <ul className="space-y-2 text-fd-secondary-foreground">
              <li>
                <Link href={withLocale("/docs/guides/architecture", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Kiến trúc hệ sinh thái" : "Ecosystem Architecture"}
                </Link>
              </li>
              <li>
                <Link href={withLocale("/docs/guides/web-authentication", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Xác thực Web (OAuth 2.0 PKCE)" : "Web Authentication Guide"}
                </Link>
              </li>
              <li>
                <Link href={withLocale("/docs/cloud/vntez-iam/troubleshooting", locale)} className="hover:text-fd-foreground">
                  {isVi ? "Xử lý sự cố" : "Troubleshooting"}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-semibold text-fd-foreground mb-3">
              {isVi ? "Hệ sinh thái & Hỗ trợ" : "Ecosystem & Support"}
            </div>
            <ul className="space-y-2 text-fd-secondary-foreground">
              <li>
                <a href="https://vntez-console.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  VNTEZ Console
                </a>
              </li>
              <li>
                <a href="https://vntez-trust.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  Trust Center
                </a>
              </li>
              <li>
                <a href="https://vntez.vercel.app" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  VNTEZ Portal
                </a>
              </li>
              <li>
                <a href="https://github.com/hnamhocit" target="_blank" rel="noopener noreferrer" className="hover:text-fd-foreground">
                  GitHub
                </a>
              </li>
              <li>
                <a href="mailto:hnamhocit@gmail.com" className="hover:text-fd-foreground">
                  hnamhocit@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
  );
}
