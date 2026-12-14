export function FacebookBrandLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        d="M16.671 15.469l.532-3.469h-3.328V9.749c0-.949.465-1.874 1.956-1.874h1.513V4.922s-1.373-.234-2.686-.234c-2.741 0-4.533 1.661-4.533 4.668V12H7.078v3.469h3.047v8.385a12.1 12.1 0 003.75 0v-8.385h2.796z"
        fill="#FFFFFF"
      />
    </svg>
  )
}

export function ZaloBrandLogo({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#0068FF" />
      <path
        d="M6.2 7.5h4.9v1.3l-3.2 4.7h3.3V15H6.1v-1.3l3.2-4.7H6.2V7.5zm6.6 2.1h1.3v.6c.3-.4.8-.7 1.4-.7 1.2 0 2 .9 2 2.4v3.1h-1.4v-2.8c0-.8-.4-1.3-1.1-1.3-.7 0-1.1.5-1.1 1.3V15h-1.1V9.6z"
        fill="#FFFFFF"
      />
    </svg>
  )
}
