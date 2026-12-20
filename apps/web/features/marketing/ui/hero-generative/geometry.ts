export interface GenerativeBuffers {
  buildPositions: Float32Array
  connectPositions: Float32Array
  transformPositions: Float32Array
  seeds: Float32Array
  colorMix: Float32Array
  sizes: Float32Array
  connectionPairs: Uint16Array
}

// Deterministic pseudo-random generator for reproducible builds
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function createGenerativeBuffers(
  count: number,
  connectionCount: number
): GenerativeBuffers {
  const rand = seededRandom(20261214)

  const buildPositions = new Float32Array(count * 3)
  const connectPositions = new Float32Array(count * 3)
  const transformPositions = new Float32Array(count * 3)
  const seeds = new Float32Array(count)
  const colorMix = new Float32Array(count)
  const sizes = new Float32Array(count)

  // 4 cluster centers for Phase 2 (CONNECT) representing VNTEZ's 4 pillars
  const clusterCenters: [number, number, number][] = [
    [-1.65, 0.95, 0.35],
    [1.65, 1.05, -0.35],
    [-1.45, -1.05, -0.25],
    [1.55, -0.95, 0.4],
  ]

  for (let i = 0; i < count; i++) {
    const i3 = i * 3
    seeds[i] = rand()
    colorMix[i] = rand()
    sizes[i] = 0.75 + rand() * 1.15

    // Phase 1: BUILD — 5 precision-aligned sculptural planes
    const layer = i % 5
    const tLayer = (i / count) * Math.PI * 2 * 4.0
    const rLayer = 0.45 + ((i % 40) / 40) * 1.45
    buildPositions[i3] = Math.cos(tLayer) * rLayer
    buildPositions[i3 + 1] = (layer - 2) * 0.52 + Math.sin(tLayer * 2.0) * 0.12
    buildPositions[i3 + 2] = Math.sin(tLayer) * rLayer * 0.85

    // Phase 2: CONNECT — 4 organized satellite formations in spatial orbit
    const cIdx = i % 4
    const center = clusterCenters[cIdx]!
    const theta = rand() * Math.PI * 2
    const phi = Math.acos(2 * rand() - 1)
    const radius = 0.38 + rand() * 0.46

    connectPositions[i3] = center[0] + radius * Math.sin(phi) * Math.cos(theta)
    connectPositions[i3 + 1] = center[1] + radius * Math.sin(phi) * Math.sin(theta)
    connectPositions[i3 + 2] = center[2] + radius * Math.cos(phi)

    // Phase 3: TRANSFORM — unified sweeping helical torus-arch formation
    const u = (i / count) * Math.PI * 2 * 3.0
    const v = rand() * Math.PI * 2
    const majorR = 1.68
    const minorR = 0.42 + 0.18 * Math.sin(u * 0.5)
    const x = (majorR + minorR * Math.cos(v)) * Math.cos(u * 0.333)
    const y = (majorR * 0.72 + minorR * Math.cos(v)) * Math.sin(u * 0.333) + 0.25 * Math.sin(u)
    const z = minorR * Math.sin(v) + 0.35 * Math.cos(u * 0.5)

    transformPositions[i3] = x
    transformPositions[i3 + 1] = y
    transformPositions[i3 + 2] = z
  }

  // Connection pairs linking across the 4 clusters during Phase 2
  const connectionPairs = new Uint16Array(connectionCount * 2)
  for (let c = 0; c < connectionCount; c++) {
    const aCluster = c % 4
    const bCluster = (aCluster + 1 + (c % 2)) % 4
    const aIndex = Math.min(count - 1, aCluster + Math.floor(rand() * (count / 4)) * 4)
    const bIndex = Math.min(count - 1, bCluster + Math.floor(rand() * (count / 4)) * 4)
    connectionPairs[c * 2] = aIndex
    connectionPairs[c * 2 + 1] = bIndex
  }

  return {
    buildPositions,
    connectPositions,
    transformPositions,
    seeds,
    colorMix,
    sizes,
    connectionPairs,
  }
}
