export function TrustHeroVisual({ locale }: { locale: "en" | "vi" }) {
  const labels =
    locale === "vi"
      ? {
          privacy: "Quyền riêng tư",
          identity: "Định danh",
          policies: "Chính sách",
          security: "Bảo mật",
        }
      : {
          privacy: "Privacy",
          identity: "Identity",
          policies: "Policies",
          security: "Security",
        };

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox="0 0 560 360"
        className="w-full h-auto"
        role="img"
        aria-label="Conceptual trust architecture connecting Privacy, Identity, Policies, and Security"
      >
        <defs>
          <radialGradient id="trust-core-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#0078D4" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#0D1117" stopOpacity="0" />
          </radialGradient>

          <pattern id="trust-grid" width="28" height="28" patternUnits="userSpaceOnUse">
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="rgba(148, 163, 184, 0.08)"
              strokeWidth="1"
            />
          </pattern>

          <linearGradient id="shield-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#93C5FD" />
            <stop offset="100%" stopColor="#0078D4" />
          </linearGradient>
        </defs>

        {/* Technical grid backdrop */}
        <rect x="0" y="0" width="560" height="360" rx="16" fill="url(#trust-grid)" />

        {/* Restrained radial illumination */}
        <circle cx="280" cy="180" r="150" fill="url(#trust-core-glow)" />

        {/* Layered geometric rings */}
        <circle
          cx="280"
          cy="180"
          r="128"
          fill="none"
          stroke="rgba(96, 165, 250, 0.14)"
          strokeWidth="1"
        />
        <circle
          cx="280"
          cy="180"
          r="92"
          fill="none"
          stroke="rgba(96, 165, 250, 0.22)"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Static connector lines */}
        <g stroke="rgba(148, 163, 184, 0.22)" strokeWidth="1.25" fill="none">
          <path d="M 122 86 L 236 154" />
          <path d="M 438 86 L 324 154" />
          <path d="M 122 274 L 236 206" />
          <path d="M 438 274 L 324 206" />
        </g>

        {/* Animated signal pulses (respects prefers-reduced-motion in CSS) */}
        <g
          className="trust-signal-flow"
          stroke="#60A5FA"
          strokeWidth="1.75"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M 122 86 L 236 154" />
          <path d="M 438 86 L 324 154" />
          <path d="M 122 274 L 236 206" />
          <path d="M 438 274 L 324 206" />
        </g>

        {/* Central Trust Geometric Emblem */}
        <g transform="translate(280, 180)">
          <rect
            x="-44"
            y="-44"
            width="88"
            height="88"
            rx="20"
            fill="#111827"
            stroke="rgba(96, 165, 250, 0.35)"
            strokeWidth="1.25"
          />
          <path
            d="M 0 -24 L 22 -14 V 3 C 22 17 12.5 29 0 33 C -12.5 29 -22 17 -22 3 V -14 L 0 -24 Z"
            fill="rgba(0, 120, 212, 0.18)"
            stroke="url(#shield-stroke)"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M -8 4 L -2 10 L 10 -2"
            fill="none"
            stroke="#93C5FD"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {/* Connected Conceptual Nodes */}
        {/* 1. Privacy */}
        <g transform="translate(36, 56)">
          <rect
            width="124"
            height="44"
            rx="10"
            fill="#111827"
            stroke="rgba(148, 163, 184, 0.22)"
          />
          <circle cx="18" cy="22" r="4" fill="#60A5FA" className="trust-node-pulse" />
          <text
            x="32"
            y="26"
            fontFamily="var(--font-sans)"
            fontSize="12.5"
            fontWeight="500"
            fill="#F4F4F5"
          >
            {labels.privacy}
          </text>
        </g>

        {/* 2. Identity */}
        <g transform="translate(400, 56)">
          <rect
            width="124"
            height="44"
            rx="10"
            fill="#111827"
            stroke="rgba(148, 163, 184, 0.22)"
          />
          <circle cx="18" cy="22" r="4" fill="#60A5FA" className="trust-node-pulse" />
          <text
            x="32"
            y="26"
            fontFamily="var(--font-sans)"
            fontSize="12.5"
            fontWeight="500"
            fill="#F4F4F5"
          >
            {labels.identity}
          </text>
        </g>

        {/* 3. Policies */}
        <g transform="translate(36, 260)">
          <rect
            width="124"
            height="44"
            rx="10"
            fill="#111827"
            stroke="rgba(148, 163, 184, 0.22)"
          />
          <circle cx="18" cy="22" r="4" fill="#60A5FA" className="trust-node-pulse" />
          <text
            x="32"
            y="26"
            fontFamily="var(--font-sans)"
            fontSize="12.5"
            fontWeight="500"
            fill="#F4F4F5"
          >
            {labels.policies}
          </text>
        </g>

        {/* 4. Security */}
        <g transform="translate(400, 260)">
          <rect
            width="124"
            height="44"
            rx="10"
            fill="#111827"
            stroke="rgba(148, 163, 184, 0.22)"
          />
          <circle cx="18" cy="22" r="4" fill="#60A5FA" className="trust-node-pulse" />
          <text
            x="32"
            y="26"
            fontFamily="var(--font-sans)"
            fontSize="12.5"
            fontWeight="500"
            fill="#F4F4F5"
          >
            {labels.security}
          </text>
        </g>
      </svg>
    </div>
  );
}
