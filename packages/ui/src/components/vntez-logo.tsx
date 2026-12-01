export interface VntezLogoProps {
  className?: string
  size?: number
}

/** Shared original brand mark, synchronized by scripts/sync-brand.mjs. */
export function VntezLogo({ className = "", size = 32 }: VntezLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/logo.webp"
      alt="VNTEZ"
      width={size}
      height={size}
      className={`object-contain shrink-0 ${className}`}
    />
  )
}
