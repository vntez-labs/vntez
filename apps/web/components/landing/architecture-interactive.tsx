"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { useTranslations } from "next-intl"

const LAYER_DEFS = [
  {
    id: "clients",
    nodes: ["Web Apps (Next.js / Astro)", "BMAN POS (SQLite)", "External Clients"],
  },
  {
    id: "identity",
    nodes: ["OAuth 2.0 / OIDC", "JWKS (RS256)", "App-Scoped RBAC"],
  },
  {
    id: "services",
    nodes: ["Edge Storage (S3)", "Postgres / Realtime Sync", "Workers Hub Telemetry"],
  },
] as const

export function ArchitectureInteractive() {
  const t = useTranslations("Architecture")
  const [activeId, setActiveId] = useState<(typeof LAYER_DEFS)[number]["id"]>("identity")
  const active = LAYER_DEFS.find((l) => l.id === activeId) ?? LAYER_DEFS[1]

  return (
    <section
      id="architecture"
      className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14 py-20 sm:py-28"
    >
      <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
        <h2 className="font-display text-[clamp(1.85rem,4vw,3rem)] font-semibold tracking-[-0.025em] text-foreground leading-[1.1]">
          {t("title")}
        </h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
          {t("subtitle")}
        </p>
      </div>

      <div className="rounded-3xl bg-card p-6 sm:p-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr_auto_1fr] gap-4 items-center">
          {LAYER_DEFS.map((layer, idx) => {
            const isSelected = layer.id === activeId
            return (
              <div key={layer.id} className="contents">
                <button
                  type="button"
                  onClick={() => setActiveId(layer.id)}
                  className={`text-left rounded-2xl p-5 border transition-all cursor-pointer h-full flex flex-col justify-between space-y-4 ${
                    isSelected
                      ? "bg-background border-primary"
                      : "bg-background/70 border-border/60 hover:border-foreground/25"
                  }`}
                >
                  <div className="space-y-1.5">
                    <span
                      className={`font-mono text-[10px] font-semibold tracking-wider ${
                        isSelected ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {t(`layers.${layer.id}.boundary`)}
                    </span>
                    <h3 className="font-display text-base font-semibold text-foreground">
                      {t(`layers.${layer.id}.title`)}
                    </h3>
                  </div>

                  <div className="space-y-1.5">
                    {layer.nodes.map((node) => (
                      <div
                        key={node}
                        className="rounded-lg bg-card px-3 py-1.5 font-mono text-[11px] text-foreground"
                      >
                        {node}
                      </div>
                    ))}
                  </div>
                </button>

                {idx < LAYER_DEFS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden lg:flex items-center justify-center px-1"
                  >
                    <svg width="32" height="16" viewBox="0 0 32 16" fill="none">
                      <path
                        d="M0 8 H28 M23 3 L28 8 L23 13"
                        className="stroke-primary"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl bg-background border border-border/60 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1 max-w-2xl">
              <div className="font-display text-sm font-semibold text-foreground">
                {t(`layers.${active.id}.title`)}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {t(`layers.${active.id}.detail`)}
              </p>
            </div>
            <code className="shrink-0 rounded-xl bg-card px-3.5 py-2 font-mono text-[11px] text-primary">
              {t(`layers.${active.id}.flow`)}
            </code>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
