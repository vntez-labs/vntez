export interface HeroThemePalette {
  background: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
  lineColor: string
  lineOpacity: number
  particleAlpha: number
  additive: boolean
}

export const HERO_ANIMATION_CONFIG = {
  cycleDurationSeconds: 18,
  desktopParticleCount: 2400,
  mobileParticleCount: 900,
  connectionCount: 96,
  maxDprDesktop: 2,
  maxDprMobile: 1.5,
} as const

export function getHeroThemePalette(isDark: boolean): HeroThemePalette {
  if (isDark) {
    return {
      background: "#040711",
      primaryColor: "#38BDF8",
      secondaryColor: "#2997FF",
      accentColor: "#93C5FD",
      lineColor: "#38BDF8",
      lineOpacity: 0.36,
      particleAlpha: 0.98,
      additive: true,
    }
  }

  return {
    background: "#F8FAFC",
    primaryColor: "#0052CC",
    secondaryColor: "#0071E3",
    accentColor: "#0284C7",
    lineColor: "#0071E3",
    lineOpacity: 0.24,
    particleAlpha: 0.88,
    additive: false,
  }
}
