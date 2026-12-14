export function HeroArchitectureSvg() {
  return (
    <div className="w-full rounded-2xl bg-[var(--vntez-surface)] p-5 sm:p-6">
      <svg
        viewBox="0 0 540 340"
        className="w-full h-auto"
        role="img"
        aria-label="VNTEZ ecosystem architecture connecting client applications to VNTEZ IAM, Edge Storage, and Workers Hub"
      >
        <defs>
          <marker
            id="vntez-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--vntez-primary)" />
          </marker>
        </defs>

        {/* Subtle dot backdrop */}
        <pattern id="vntez-dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="var(--vntez-muted-foreground)" fillOpacity="0.22" />
        </pattern>
        <rect x="0" y="0" width="540" height="340" rx="12" fill="url(#vntez-dots)" />

        {/* Connection paths */}
        <path
          d="M 195 170 C 235 170, 245 72, 295 72"
          fill="none"
          stroke="var(--vntez-primary)"
          strokeWidth="2"
          markerEnd="url(#vntez-arrow)"
        />
        <path
          d="M 195 170 L 295 170"
          fill="none"
          stroke="var(--vntez-primary)"
          strokeWidth="2"
          markerEnd="url(#vntez-arrow)"
        />
        <path
          d="M 195 170 C 235 170, 245 268, 295 268"
          fill="none"
          stroke="var(--vntez-muted-foreground)"
          strokeOpacity="0.45"
          strokeWidth="1.75"
          strokeDasharray="4 4"
        />

        {/* Client Application Node */}
        <g>
          <rect
            x="24"
            y="118"
            width="170"
            height="104"
            rx="12"
            fill="var(--vntez-background)"
            stroke="var(--vntez-border)"
            strokeWidth="1.25"
          />
          <text
            x="42"
            y="148"
            fontFamily="var(--font-sans)"
            fontSize="13"
            fontWeight="600"
            fill="var(--vntez-foreground)"
          >
            Your Application
          </text>
          <text
            x="42"
            y="170"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            fill="var(--vntez-muted-foreground)"
          >
            Web · Mobile · CLI
          </text>
          <text
            x="42"
            y="194"
            fontFamily="var(--font-mono)"
            fontSize="10"
            fill="var(--vntez-primary)"
          >
            Standard HTTP + PKCE
          </text>
        </g>

        {/* VNTEZ IAM Node */}
        <g>
          <rect
            x="300"
            y="30"
            width="216"
            height="84"
            rx="12"
            fill="var(--vntez-primary)"
          />
          <text
            x="320"
            y="60"
            fontFamily="var(--font-sans)"
            fontSize="13.5"
            fontWeight="700"
            fill="var(--vntez-primary-foreground)"
          >
            VNTEZ IAM
          </text>
          <text
            x="320"
            y="82"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            fill="var(--vntez-primary-foreground)"
            fillOpacity="0.9"
          >
            OAuth 2.0 PKCE · RBAC
          </text>
        </g>

        {/* Edge Storage Node */}
        <g>
          <rect
            x="300"
            y="128"
            width="216"
            height="84"
            rx="12"
            fill="var(--vntez-background)"
            stroke="var(--vntez-border)"
            strokeWidth="1.25"
          />
          <text
            x="320"
            y="158"
            fontFamily="var(--font-sans)"
            fontSize="13.5"
            fontWeight="600"
            fill="var(--vntez-foreground)"
          >
            Edge Storage
          </text>
          <text
            x="320"
            y="180"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            fill="var(--vntez-muted-foreground)"
          >
            S3/R2 Single &amp; Multipart
          </text>
        </g>

        {/* Workers Hub Node */}
        <g>
          <rect
            x="300"
            y="226"
            width="216"
            height="84"
            rx="12"
            fill="var(--vntez-background)"
            stroke="var(--vntez-border)"
            strokeWidth="1.25"
          />
          <text
            x="320"
            y="256"
            fontFamily="var(--font-sans)"
            fontSize="13.5"
            fontWeight="600"
            fill="var(--vntez-foreground)"
          >
            Workers Hub
          </text>
          <text
            x="320"
            y="278"
            fontFamily="var(--font-mono)"
            fontSize="10.5"
            fill="var(--vntez-muted-foreground)"
          >
            Dispatch · Cache · Telemetry
          </text>
        </g>
      </svg>
    </div>
  );
}
