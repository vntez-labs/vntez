"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { useTheme } from "next-themes"
import {
  getHeroThemePalette,
  HERO_ANIMATION_CONFIG,
} from "@/components/landing/hero-generative/config"
import { createGenerativeBuffers } from "@/components/landing/hero-generative/geometry"
import {
  HERO_FRAGMENT_SHADER,
  HERO_VERTEX_SHADER,
} from "@/components/landing/hero-generative/shaders"
import { HeroStaticFallback } from "@/components/landing/hero-generative/static-fallback"

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false
  try {
    const canvas = document.createElement("canvas")
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    )
  } catch {
    return false
  }
}

export default function HeroGenerativeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === "dark"

  const [fallbackMode, setFallbackMode] = useState(false)
  const paletteRef = useRef(getHeroThemePalette(isDark))
  const materialRef = useRef<THREE.ShaderMaterial | null>(null)
  const lineMaterialRef = useRef<THREE.LineBasicMaterial | null>(null)

  // Keep theme palette live without tearing down the WebGL context
  useEffect(() => {
    const palette = getHeroThemePalette(isDark)
    paletteRef.current = palette
    const mat = materialRef.current
    if (mat) {
      mat.uniforms.uColorPrimary!.value.set(palette.primaryColor)
      mat.uniforms.uColorSecondary!.value.set(palette.secondaryColor)
      mat.uniforms.uColorAccent!.value.set(palette.accentColor)
      mat.uniforms.uAlpha!.value = palette.particleAlpha
      mat.blending = palette.additive ? THREE.AdditiveBlending : THREE.NormalBlending
      mat.needsUpdate = true
    }
    const lineMat = lineMaterialRef.current
    if (lineMat) {
      lineMat.color.set(palette.lineColor)
    }
  }, [isDark])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reducedMotion || !supportsWebGL()) {
      setFallbackMode(true)
      return
    }

    const isMobile = window.innerWidth < 768
    const lowCores =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4
    const count =
      isMobile || lowCores
        ? HERO_ANIMATION_CONFIG.mobileParticleCount
        : HERO_ANIMATION_CONFIG.desktopParticleCount
    const maxDpr = isMobile
      ? HERO_ANIMATION_CONFIG.maxDprMobile
      : HERO_ANIMATION_CONFIG.maxDprDesktop

    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr)

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      })
    } catch {
      setFallbackMode(true)
      return
    }

    renderer.setPixelRatio(dpr)
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    renderer.domElement.style.display = "block"
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100
    )
    camera.position.set(isMobile ? 0 : -1.05, isMobile ? 0.35 : 0, isMobile ? 6.2 : 5.3)

    const buffers = createGenerativeBuffers(
      count,
      HERO_ANIMATION_CONFIG.connectionCount
    )

    const geometry = new THREE.BufferGeometry()
    // Base position buffer (actual morphing happens in vertex shader)
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(buffers.buildPositions, 3)
    )
    geometry.setAttribute(
      "aPosBuild",
      new THREE.BufferAttribute(buffers.buildPositions, 3)
    )
    geometry.setAttribute(
      "aPosConnect",
      new THREE.BufferAttribute(buffers.connectPositions, 3)
    )
    geometry.setAttribute(
      "aPosTransform",
      new THREE.BufferAttribute(buffers.transformPositions, 3)
    )
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(buffers.seeds, 1))
    geometry.setAttribute(
      "aColorMix",
      new THREE.BufferAttribute(buffers.colorMix, 1)
    )
    geometry.setAttribute("aSize", new THREE.BufferAttribute(buffers.sizes, 1))

    const palette = paletteRef.current
    const material = new THREE.ShaderMaterial({
      vertexShader: HERO_VERTEX_SHADER,
      fragmentShader: HERO_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: palette.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: 0 },
        uPixelRatio: { value: dpr },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPointerStrength: { value: isMobile ? 0 : 0.24 },
        uColorPrimary: { value: new THREE.Color(palette.primaryColor) },
        uColorSecondary: { value: new THREE.Color(palette.secondaryColor) },
        uColorAccent: { value: new THREE.Color(palette.accentColor) },
        uAlpha: { value: palette.particleAlpha },
      },
    })
    materialRef.current = material

    const points = new THREE.Points(geometry, material)
    scene.add(points)

    // Flowing connection lines that surface during Phase 2 (CONNECT)
    const linePositions = new Float32Array(
      HERO_ANIMATION_CONFIG.connectionCount * 2 * 3
    )
    for (let c = 0; c < HERO_ANIMATION_CONFIG.connectionCount; c++) {
      const a = buffers.connectionPairs[c * 2]! * 3
      const b = buffers.connectionPairs[c * 2 + 1]! * 3
      const out = c * 6
      linePositions[out] = buffers.connectPositions[a]!
      linePositions[out + 1] = buffers.connectPositions[a + 1]!
      linePositions[out + 2] = buffers.connectPositions[a + 2]!
      linePositions[out + 3] = buffers.connectPositions[b]!
      linePositions[out + 4] = buffers.connectPositions[b + 1]!
      linePositions[out + 5] = buffers.connectPositions[b + 2]!
    }
    const lineGeo = new THREE.BufferGeometry()
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3))
    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(palette.lineColor),
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    lineMaterialRef.current = lineMat
    const lines = new THREE.LineSegments(lineGeo, lineMat)
    scene.add(lines)

    // Restrained pointer parallax (desktop only)
    const targetPointer = new THREE.Vector2(0, 0)
    const currentPointer = new THREE.Vector2(0, 0)
    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1)
      targetPointer.set(nx, ny)
    }
    if (!isMobile) {
      window.addEventListener("pointermove", onPointerMove, { passive: true })
    }

    // ResizeObserver
    const onResize = () => {
      if (!container) return
      const w = Math.max(1, container.clientWidth)
      const h = Math.max(1, container.clientHeight)
      const mobileNow = w < 768
      camera.aspect = w / h
      camera.position.x = mobileNow ? 0 : -1.05
      camera.position.y = mobileNow ? 0.35 : 0
      camera.position.z = mobileNow ? 6.2 : 5.3
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    const ro = new ResizeObserver(onResize)
    ro.observe(container)

    // Pause when offscreen or tab hidden
    let inViewport = true
    let tabVisible = document.visibilityState !== "hidden"
    const io = new IntersectionObserver(
      (entries) => {
        inViewport = entries[0]?.isIntersecting ?? true
      },
      { threshold: 0.05 }
    )
    io.observe(container)

    const onVisibility = () => {
      tabVisible = document.visibilityState !== "hidden"
    }
    document.addEventListener("visibilitychange", onVisibility)

    let rafId = 0
    let lastTs = performance.now()
    let elapsed = 0

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate)
      const dt = Math.min(0.05, (now - lastTs) / 1000)
      lastTs = now

      if (!inViewport || !tabVisible) return

      elapsed += dt
      const cycle = HERO_ANIMATION_CONFIG.cycleDurationSeconds
      const phase = ((elapsed % cycle) / cycle) * 3.0 // 0..3 continuous

      material.uniforms.uTime!.value = elapsed
      material.uniforms.uPhase!.value = phase

      currentPointer.lerp(targetPointer, 0.04)
      material.uniforms.uPointer!.value.copy(currentPointer)

      // Gentle spatial rotation
      const rotY = elapsed * 0.08 + currentPointer.x * 0.14
      const rotX = Math.sin(elapsed * 0.12) * 0.08 + currentPointer.y * 0.08
      points.rotation.set(rotX, rotY, 0)
      lines.rotation.set(rotX, rotY, 0)

      // Fade connection lines smoothly around Phase 2 (phase ≈ 1.0)
      const connectWeight = Math.max(0, 1.0 - Math.abs(phase - 1.0) * 1.35)
      lineMat.opacity = connectWeight * paletteRef.current.lineOpacity

      renderer.render(scene, camera)
    }

    rafId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
      if (!isMobile) {
        window.removeEventListener("pointermove", onPointerMove)
      }
      geometry.dispose()
      material.dispose()
      lineGeo.dispose()
      lineMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement)
      }
      materialRef.current = null
      lineMaterialRef.current = null
    }
  }, [])

  if (fallbackMode) {
    return <HeroStaticFallback />
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    />
  )
}
