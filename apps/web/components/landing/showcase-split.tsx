"use client"

import { useState } from "react"
import { ChevronRight, Wifi, WifiOff } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

export function ShowcaseSplit() {
  const [offline, setOffline] = useState(true)

  return (
    <section className="mx-auto max-w-6xl px-6 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT TILE: BMAN POS */}
        <div className="rounded-3xl bg-[#EFF5FF] dark:bg-[#0E1929] p-7 sm:p-10 flex flex-col justify-between space-y-6 overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-primary">
                BMAN POS
              </span>
              <button
                type="button"
                onClick={() => setOffline((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-[11px] font-mono text-foreground border border-border cursor-pointer"
              >
                {offline ? (
                  <>
                    <WifiOff className="h-3 w-3 text-amber-500" />
                    <span>Offline SQLite</span>
                  </>
                ) : (
                  <>
                    <Wifi className="h-3 w-3 text-success" />
                    <span>Đã đồng bộ Realtime</span>
                  </>
                )}
              </button>
            </div>

            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
              Bán hàng, kể cả khi mất mạng.
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {offline
                ? "Đơn hàng lưu tức thời vào SQLite cục bộ tại quầy, xuất hóa đơn không gián đoạn."
                : "Khi có kết nối trở lại, toàn bộ giao dịch tự động đồng bộ về hệ thống trung tâm."}
            </p>
            <Link
              href="/products#bman-pos"
              className="inline-flex items-center gap-0.5 text-sm text-primary hover:underline underline-offset-4"
            >
              <span>Tìm hiểu BMAN POS</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative aspect-square max-h-[320px] w-full rounded-2xl overflow-hidden bg-primary/10">
            <Image
              src="/images/bman-pos.webp"
              alt="Thiết bị bán hàng BMAN POS Offline-First"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover"
            />
          </div>
        </div>

        {/* RIGHT TILE: Edge Storage */}
        <div className="rounded-3xl bg-[#F2F7F4] dark:bg-[#0F1B15] p-7 sm:p-10 flex flex-col justify-between space-y-6 overflow-hidden">
          <div className="space-y-3">
            <span className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
              EDGE STORAGE
            </span>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-[-0.02em] text-foreground">
              Dữ liệu luôn trong tầm tay.
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Lưu trữ tệp tin, hình ảnh và hóa đơn tương thích chuẩn AWS S3 API,
              quản lý minh bạch không phát sinh chi phí ẩn.
            </p>
            <Link
              href="/products#storage"
              className="inline-flex items-center gap-0.5 text-sm text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4"
            >
              <span>Tìm hiểu Edge Storage</span>
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="relative aspect-square max-h-[320px] w-full rounded-2xl overflow-hidden">
            <Image
              src="/images/edge-storage.webp"
              alt="Kiến trúc lưu trữ đa lớp Edge Storage S3"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
