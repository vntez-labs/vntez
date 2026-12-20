"use client"

import { useMemo, useState } from "react"
import { useWebCopy } from "@/i18n/copy-client"
import NextLink from "next/link"
import { IconArrowUpRight as ArrowUpRight, IconSearch as Search } from "@workspace/ui/icons"
import { Link } from "@/i18n/navigation"

import { CATALOG_ITEMS, statusLabel, type ProductCategory } from "../data/products-catalog"
import { ProductsFeaturedShowcase } from "./products-featured-showcase"

export function ProductsPageClient() {
  const { copy } = useWebCopy()
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<ProductCategory>("all")

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return CATALOG_ITEMS.filter((item) => {
      const catOk = category === "all" || item.category === category
      const text = `${item.name} ${item.description} ${item.platform}`.toLowerCase()
      const qOk = !q || text.includes(q)
      return catOk && qOk
    })
  }, [query, category])

  const categories: { id: ProductCategory; label: string }[] = [
    { id: "all", label: copy("All") },
    { id: "consumer", label: copy("Consumer Apps") },
    { id: "business", label: copy("Business") },
    { id: "cloud", label: copy("Cloud & Developer") },
  ]

  return (
    <main>
      {/* 1. Editorial Product Introduction */}
      <section className="vntez-container pt-14 pb-12 sm:pt-20 sm:pb-16">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs font-medium text-primary">VNTEZ Products</p>
          <h1 className="font-display text-[clamp(2.35rem,4.8vw,4rem)] font-semibold tracking-[-0.03em] leading-[1.06] text-foreground">
            {copy("Independent tools crafted with restraint.")}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
            {copy("From daily typing and focus apps to business operations and developer infrastructure—each product is scoped to solve one problem cleanly.")}
          </p>
        </div>
      </section>

      {/* 2. Featured Asymmetric Bento Showcase */}
      <ProductsFeaturedShowcase />

      {/* 3. Scalable Product Directory (Separated Consumer vs Business vs Cloud) */}
      <section className="vntez-container pb-28 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-foreground">
              {copy("Product Directory")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {copy("Filter across consumer applications, business software and cloud services.")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search
                className="h-4 w-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={copy("Search products...")}
                aria-label={copy("Search products")}
                className="h-10 w-full sm:w-56 rounded-full bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = cat.id === category
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`rounded-full px-3.5 h-9 text-xs font-medium cursor-pointer transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl bg-card p-10 text-center text-sm text-muted-foreground">
            {copy("No products match your search criteria.")}
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filtered.map((item) => {
              const isDocs = item.href.startsWith("/docs")
              const linkContent = (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  <span>{copy("Open")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )

              return (
                <div
                  key={item.id}
                  className="py-6 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center"
                >
                  <div className="md:col-span-3 flex items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="font-display text-base font-semibold text-foreground">
                      {item.name}
                    </span>
                  </div>

                  <div className="md:col-span-2 text-xs text-muted-foreground">
                    {item.platform}
                  </div>

                  <div className="md:col-span-2 text-xs text-muted-foreground">
                    {statusLabel(item.status, copy)}
                  </div>

                  <div className="md:col-span-4 text-sm text-muted-foreground">
                    {copy(item.description)}
                  </div>

                  <div className="md:col-span-1 md:text-right">
                    {item.external ? (
                      <a href={item.href} target="_blank" rel="noreferrer">
                        {linkContent}
                      </a>
                    ) : isDocs ? (
                      <NextLink href={item.href}>{linkContent}</NextLink>
                    ) : (
                      <Link href={item.href}>{linkContent}</Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </main>
  )
}
