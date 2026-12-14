export interface ContactChannel {
  id: "zalo" | "facebook" | "phone" | "email"
  label: string
  description: string
  href: string
  external: boolean
}

const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "hnamhocit@gmail.com"
const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || "contact@vntez.net"
const FACEBOOK_URL =
  process.env.NEXT_PUBLIC_FACEBOOK_URL?.trim() || "https://facebook.com/hnamhocit"
const ZALO_URL =
  process.env.NEXT_PUBLIC_ZALO_URL?.trim() || "https://zalo.me/0335574737"
const CONTACT_PHONE =
  process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "0335574737"

export const CONTACT_DETAILS = {
  email: CONTACT_EMAIL,
  supportEmail: SUPPORT_EMAIL,
  facebookUrl: FACEBOOK_URL,
  zaloUrl: ZALO_URL,
  phone: CONTACT_PHONE,
}

export function getConfiguredContactChannels(): ContactChannel[] {
  const channels: ContactChannel[] = []

  if (ZALO_URL) {
    channels.push({
      id: "zalo",
      label: "Zalo",
      description: CONTACT_PHONE || "zalo.me/0335574737",
      href: ZALO_URL,
      external: true,
    })
  }

  if (FACEBOOK_URL) {
    channels.push({
      id: "facebook",
      label: "Facebook",
      description: "facebook.com/hnamhocit",
      href: FACEBOOK_URL,
      external: true,
    })
  }

  if (CONTACT_PHONE) {
    channels.push({
      id: "phone",
      label: "Phone",
      description: CONTACT_PHONE,
      href: `tel:${CONTACT_PHONE.replace(/\s+/g, "")}`,
      external: false,
    })
  }

  if (CONTACT_EMAIL) {
    channels.push({
      id: "email",
      label: "Email",
      description: CONTACT_EMAIL,
      href: `mailto:${CONTACT_EMAIL}`,
      external: false,
    })
  }

  return channels
}
