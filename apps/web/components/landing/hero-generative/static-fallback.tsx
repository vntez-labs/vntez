export function HeroStaticFallback() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_65%_at_72%_48%,rgba(0,113,227,0.14),transparent_72%)] dark:bg-[radial-gradient(ellipse_55%_65%_at_72%_48%,rgba(41,151,255,0.2),transparent_72%)]" />
      <svg
        viewBox="0 0 800 600"
        fill="none"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-[90%] lg:w-[62%] h-auto opacity-45"
      >
        <circle cx="440" cy="300" r="190" stroke="#0071E3" strokeOpacity="0.24" strokeWidth="1" />
        <circle cx="440" cy="300" r="130" stroke="#38BDF8" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="440" cy="300" r="70" stroke="#0071E3" strokeOpacity="0.32" strokeWidth="1" />
      </svg>
    </div>
  )
}
