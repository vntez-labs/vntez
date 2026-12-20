"use client"

import React, { useState, useEffect } from "react"
import { Input } from "@workspace/ui/components/input"
import { useAuthStore } from "@workspace/auth/store"
import { fixVietnameseEncoding } from "@workspace/auth/encoding"
import { Button } from "@workspace/ui/components/button"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import { IconCheck as Check, IconLoader2 as Loader2, IconCamera as Camera } from "@workspace/ui/icons"

export function ProfileEditCard() {
  const { user, setUser } = useAuthStore()

  const [name, setName] = useState("")
  const [avatar, setAvatar] = useState("")
  const [phone, setPhone] = useState("")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setName(fixVietnameseEncoding(user.name) || "")
      setAvatar(user.avatar || "")
      setPhone(typeof user.phone === "string" ? user.phone : "")
    }
  }, [user])

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)
      if (avatar) formData.append("oldUrl", avatar)
      formData.append("appId", "user_profile")

      const data = await api.upload<{ url: string }>("/api/apps/upload", formData)
      setAvatar(data.url)
      toast.success("Avatar uploaded")
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to upload avatar")
    } finally {
      setIsUploading(false)
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) {
      toast.error("Display name cannot be empty.")
      return
    }

    setIsSaving(true)
    try {
      const data = await api.patch<{
        success: boolean
        user: { name: string; avatar?: string | null; phone?: string | null }
      }>("/api/profile", {
        name: name.trim(),
        avatar: avatar.trim() || null,
        phone: phone.trim() || null,
      })

      if (data.user && user) {
        setUser({
          ...user,
          name: data.user.name,
          avatar: data.user.avatar ?? undefined,
          phone: data.user.phone ?? undefined,
        })
        toast.success("Profile updated")
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="grid grid-cols-1 gap-6 py-6 lg:grid-cols-12">
      <div className="lg:col-span-4">
        <h2 className="text-sm font-semibold text-foreground">
          Administrator Profile
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Display name, avatar, and contact details synced with VNTEZ IAM.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4 lg:col-span-8">
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
                alt={name || "Avatar"}
                className="size-14 rounded-xl object-cover"
              />
            ) : (
              <div className="flex size-14 items-center justify-center rounded-xl bg-secondary font-mono text-base font-bold text-primary">
                {name ? name.slice(0, 2).toUpperCase() : "AD"}
              </div>
            )}

            <label className="absolute -right-1.5 -bottom-1.5 cursor-pointer rounded-full bg-primary p-1.5 text-primary-foreground hover:opacity-90">
              <Camera className="size-3" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                disabled={isUploading}
                className="hidden"
              />
            </label>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <label className="block text-xs font-medium text-foreground">
              {isUploading ? "Uploading to R2..." : "Avatar URL"}
            </label>
            <Input
              type="text"
              placeholder="Paste an image URL..."
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="h-9 font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Display Name *
            </label>
            <Input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name..."
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-foreground">
              Phone Number
            </label>
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+84 912 345 678"
              className="h-9 text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-foreground">
              Identity Email
            </label>
            <span className="font-mono text-[11px] text-muted-foreground">
              VNTEZ IAM SSO
            </span>
          </div>
          <Input
            type="email"
            disabled
            value={user?.email || "admin@vntez.com"}
            className="h-9 cursor-not-allowed bg-secondary font-mono text-xs text-muted-foreground"
          />
        </div>

        <div className="flex justify-end pt-1">
          <Button
            type="submit"
            size="sm"
            disabled={isSaving || isUploading}
            className="h-8 cursor-pointer gap-1.5 px-4 text-xs"
          >
            {isSaving ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check className="size-3.5" />
                <span>Save Profile</span>
              </>
            )}
          </Button>
        </div>
      </form>
    </section>
  )
}
