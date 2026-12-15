import { CONTAINERS } from '@/assets/containers'
import { computeSubstrateSlices, SUBSTRATE_META } from '@/assets/substrate'
import type { ContainerId, SubstrateLayer, TerrainSculptStamp } from '@/types/terrarium'

/**
 * Shared deterministic organic terrain height offset used by both SubstrateSystem
 * and object placement so plants rest flush on the undulating soil surface.
 */
export function organicHeightOffset(
  x: number,
  z: number,
  amplitude: number,
  seedOffset: number,
  radialFrac: number
): number {
  const wave1 = Math.sin(x * 2.3 + seedOffset) * Math.cos(z * 2.1 - seedOffset * 0.6)
  const wave2 = Math.sin((x + z) * 4.4 + seedOffset * 1.7) * 0.42
  const mound = Math.exp(-((x - 0.16) ** 2 + (z + 0.12) ** 2) * 1.5) * 0.7
  const edgeSoften = 1 - 0.35 * Math.pow(Math.min(1, Math.max(0, radialFrac)), 3)
  return (wave1 * 0.45 + wave2 * 0.25 + mound) * amplitude * edgeSoften
}

/** Soft radial falloff for sculpt brush stamps. */
export function sculptHeightOffset(
  x: number,
  z: number,
  stamps: readonly TerrainSculptStamp[] | undefined
): number {
  if (!stamps || stamps.length === 0) return 0
  let total = 0
  for (const stamp of stamps) {
    const dx = x - stamp.x
    const dz = z - stamp.z
    const r = Math.max(0.04, stamp.radius)
    const t = Math.hypot(dx, dz) / r
    if (t >= 1) continue
    // Smoothstep falloff keeps brush strokes looking natural
    const falloff = (1 - t) * (1 - t) * (1 + 2 * t)
    total += stamp.strength * falloff
  }
  return total
}

/**
 * Returns the exact world Y height of the top terrain surface at (x, z).
 * Falls back to the container's glass floor if all substrate layers are disabled.
 */
export function getTerrainSurfaceY(
  x: number,
  z: number,
  containerId: ContainerId,
  layers: readonly SubstrateLayer[],
  stamps?: readonly TerrainSculptStamp[]
): number {
  const spec = CONTAINERS[containerId]
  const slices = computeSubstrateSlices(layers, spec.baseY + 0.004, spec.height * 0.48)
  if (slices.length === 0) {
    return spec.baseY + 0.005 + sculptHeightOffset(x, z, stamps)
  }

  const topIndex = slices.length - 1
  const topSlice = slices[topIndex]
  const meta = SUBSTRATE_META[topSlice.layer.type]
  const topRadius = spec.getInteriorRadiusAtY(topSlice.yTop)
  const radialFrac = topRadius > 0 ? Math.min(1, Math.hypot(x, z) / topRadius) : 0
  const topAmp = meta.undulation * 1.35

  return (
    topSlice.yTop +
    organicHeightOffset(x, z, topAmp, topIndex * 3.1 + 1.4, radialFrac) +
    sculptHeightOffset(x, z, stamps)
  )
}

/**
 * Clamps a 3D position strictly inside the container's interior volume,
 * accounting for footprint radius and polygonal apothem for faceted vessels.
 */
export function clampPositionToVessel(
  position: [number, number, number],
  containerId: ContainerId,
  footprintRadius = 0.18,
  scale = 1
): [number, number, number] {
  const spec = CONTAINERS[containerId]
  const minY = spec.baseY + 0.005
  const maxY = spec.height - 0.18
  const y = Math.min(maxY, Math.max(minY, position[1]))

  let interiorR = spec.getInteriorRadiusAtY(y)
  if (typeof spec.sides === 'number') {
    // Inscribed apothem of regular polygon so objects never poke through flat glass panes
    interiorR *= Math.cos(Math.PI / spec.sides)
  }

  const margin = Math.min(interiorR * 0.6, Math.max(0.08, footprintRadius * scale * 0.65))
  const allowedR = Math.max(0.04, interiorR - margin)

  let [x, , z] = position
  const dist = Math.hypot(x, z)
  if (dist > allowedR && dist > 1e-6) {
    const k = allowedR / dist
    x *= k
    z *= k
  }

  return [x, y, z]
}

export function snapCoord(value: number, enabled: boolean, step = 0.08): number {
  if (!enabled) return value
  return Math.round(value / step) * step
}
