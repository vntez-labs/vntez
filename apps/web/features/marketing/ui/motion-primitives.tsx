"use client"

import type { ReactNode } from "react"
import { MotionConfig, motion } from "motion/react"

export const MARKETING_EASE = [0.22, 1, 0.36, 1] as const

export const MARKETING_VIEWPORT = {
  once: true,
  amount: "some",
} as const

export function LandingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}

interface RevealProps {
  children: ReactNode
  className?: string
  delay?: number
  duration?: number
  y?: number
  scale?: number
}

export function Reveal({
  children,
  className,
  delay = 0,
  duration = 0.65,
  y = 20,
  scale = 1,
}: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, scale }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={MARKETING_VIEWPORT}
      transition={{ duration, delay, ease: MARKETING_EASE }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerGridProps {
  children: ReactNode
  className?: string
  stagger?: number
  delayChildren?: number
}

export function StaggerGrid({
  children,
  className,
  stagger = 0.08,
  delayChildren = 0.04,
}: StaggerGridProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={MARKETING_VIEWPORT}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

interface StaggerItemProps {
  children: ReactNode
  className?: string
  y?: number
  scale?: number
  duration?: number
}

export function StaggerItem({
  children,
  className,
  y = 18,
  scale = 1,
  duration = 0.6,
}: StaggerItemProps) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y, scale },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration, ease: MARKETING_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  )
}
