"use client"

import { useCallback, useEffect, useState } from "react"

import { SIDEBAR_KEY } from "@/lib/sidebar-preference"

export function useSidebarPreference() {
  const [collapsed, setCollapsed] = useState(false)
  useEffect(() => {
    const sync = () => {
      let value = false
      try {
        value = localStorage.getItem(SIDEBAR_KEY) === "true"
      } catch {}
      document.documentElement.dataset.sidebarCollapsed = String(value)
      setCollapsed(value)
    }
    sync()
    window.addEventListener("storage", sync)
    return () => window.removeEventListener("storage", sync)
  }, [])
  const toggle = useCallback(() => {
    const value = document.documentElement.dataset.sidebarCollapsed !== "true"
    document.documentElement.dataset.sidebarCollapsed = String(value)
    try {
      localStorage.setItem(SIDEBAR_KEY, String(value))
    } catch {}
    setCollapsed(value)
  }, [])
  return { collapsed, toggle }
}
