"use client"

import { useState } from "react"
import { IconArrowRight as ArrowRight, IconKey as KeyRound, IconLoader2 as Loader2 } from "@workspace/ui/icons"

export function LoginButton() {
  const [isLoading, setIsLoading] = useState(false)

  const handleSignIn = () => {
    try {
      setIsLoading(true)
      window.location.assign(`/api/auth/login${window.location.search}`)
    } catch (err) {
      console.error("VNTEZ IAM sign in failed:", err)
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignIn}
      disabled={isLoading}
      className="group flex h-11 w-full cursor-pointer items-center justify-between rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-70"
    >
      <span className="flex items-center gap-2.5">
        {isLoading ? (
          <Loader2 className="size-4 shrink-0 animate-spin" />
        ) : (
          <KeyRound className="size-4 shrink-0" />
        )}
        <span>
          {isLoading
            ? "Redirecting to VNTEZ IAM..."
            : "Continue with VNTEZ IAM"}
        </span>
      </span>
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </button>
  )
}
