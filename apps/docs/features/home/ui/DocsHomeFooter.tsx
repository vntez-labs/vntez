import Link from "next/link";
import type { DocsMessages } from "@workspace/langs/docs";
import { withLocale, type Locale } from "@/lib/i18n";

type FooterCopy = DocsMessages["home"]["footer"];

export function DocsHomeFooter({ locale, copy }: { locale: Locale; copy: FooterCopy }) {
  return (
    <footer className="mx-auto max-w-[1360px] px-6 sm:px-10 lg:px-12 pt-14 mt-8 border-t border-fd-border">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm">
        <FooterGroup title={copy.apiTitle}>
          <FooterLink href={withLocale("/api-reference", locale)}>{copy.interactiveApi}</FooterLink>
          <FooterDownload href="/openapi/vntez-iam.openapi.json">vntez-iam.openapi.json</FooterDownload>
          <FooterDownload href="/openapi/edge-storage.openapi.json">edge-storage.openapi.json</FooterDownload>
        </FooterGroup>
        <FooterGroup title={copy.guidesTitle}>
          <FooterLink href={withLocale("/docs/guides/architecture", locale)}>{copy.architecture}</FooterLink>
          <FooterLink href={withLocale("/docs/guides/web-authentication", locale)}>{copy.authentication}</FooterLink>
          <FooterLink href={withLocale("/docs/cloud/vntez-iam/troubleshooting", locale)}>{copy.troubleshooting}</FooterLink>
        </FooterGroup>
        <FooterGroup title={copy.supportTitle}>
          <FooterLink href="https://vntez-console.vercel.app">VNTEZ Console</FooterLink>
          <FooterLink href="https://vntez-trust.vercel.app">Trust Center</FooterLink>
          <FooterLink href="https://vntez.vercel.app">VNTEZ Portal</FooterLink>
          <FooterLink href="https://github.com/hnamhocit">GitHub</FooterLink>
          <FooterLink href="mailto:hnamhocit@gmail.com">hnamhocit@gmail.com</FooterLink>
        </FooterGroup>
      </div>
    </footer>
  );
}

function FooterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><div className="font-semibold text-fd-foreground mb-3">{title}</div><ul className="space-y-2 text-fd-secondary-foreground">{children}</ul></div>;
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <li><Link href={href} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined} className="hover:text-fd-foreground">{children}</Link></li>;
}

function FooterDownload({ href, children }: { href: string; children: React.ReactNode }) {
  return <li><a href={href} download className="font-mono text-xs hover:text-fd-foreground">{children}</a></li>;
}
