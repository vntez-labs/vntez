import Image from "next/image"
import { IconChevronRight as ChevronRight } from "@workspace/ui/icons"
import { Link } from "@/i18n/navigation"

export interface CloudTileProps {
  label: string
  accentClassName: string
  headline: string
  description: string
  linkLabel: string
  href: string
  imageSrc: string
  imageAlt: string
  metaNote?: string
  layout?: "horizontal" | "vertical"
  className?: string
  footerSlot?: React.ReactNode
}

export function CloudTile({
  label,
  accentClassName,
  headline,
  description,
  linkLabel,
  href,
  imageSrc,
  imageAlt,
  metaNote,
  layout = "vertical",
  className = "",
  footerSlot,
}: CloudTileProps) {
  if (layout === "horizontal") {
    return (
      <div
        style={{ backgroundColor: "#0B101B" }}
        className={`group relative overflow-hidden rounded-3xl cloud-tile-surface grid grid-cols-1 lg:grid-cols-12 items-center ${className}`}
      >
        <div className="lg:col-span-5 p-7 sm:p-10 lg:p-12 space-y-5 relative z-10">
          <div className="flex items-center justify-between gap-3">
            <span className={`text-xs font-medium tracking-wide ${accentClassName}`}>
              {label}
            </span>
            {metaNote && (
              <span className="text-[11px] text-[#86868B]">{metaNote}</span>
            )}
          </div>

          <h3 className="font-display text-[clamp(1.65rem,2.8vw,2.4rem)] font-semibold tracking-[-0.025em] leading-[1.12] text-white">
            {headline}
          </h3>

          <p className="text-sm sm:text-base text-[#9CA3AF] leading-relaxed">
            {description}
          </p>

          {footerSlot}

          <div className="pt-1">
            <Link
              href={href}
              className={`inline-flex items-center gap-1 text-sm font-medium hover:underline underline-offset-4 ${accentClassName}`}
            >
              <span>{linkLabel}</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 relative aspect-[16/10] w-full overflow-hidden">
          <Image
            src={imageSrc}
            alt={imageAlt}
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02] [mask-image:radial-gradient(ellipse_88%_88%_at_55%_50%,#000_62%,transparent_100%)]"
          />
        </div>
      </div>
    )
  }

  return (
    <div
      style={{ backgroundColor: "#0B101B" }}
      className={`group relative overflow-hidden rounded-3xl cloud-tile-surface flex flex-col justify-between ${className}`}
    >
      <div className="p-7 sm:p-10 space-y-3.5 relative z-10">
        <div className="flex items-center justify-between gap-3">
          <span className={`text-xs font-medium tracking-wide ${accentClassName}`}>
            {label}
          </span>
          {metaNote && (
            <span className="text-[11px] text-[#86868B]">{metaNote}</span>
          )}
        </div>

        <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.12] text-white">
          {headline}
        </h3>

        <p className="text-sm text-[#9CA3AF] leading-relaxed max-w-md">
          {description}
        </p>

        <div className="pt-1">
          <Link
            href={href}
            className={`inline-flex items-center gap-1 text-sm font-medium hover:underline underline-offset-4 ${accentClassName}`}
          >
            <span>{linkLabel}</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="relative aspect-[16/10] w-full overflow-hidden -mt-4">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes="(max-width: 1024px) 100vw, 48vw"
          className="object-cover object-center transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02] [mask-image:radial-gradient(ellipse_85%_85%_at_50%_55%,#000_60%,transparent_100%)]"
        />
      </div>
    </div>
  )
}
