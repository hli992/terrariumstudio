import type { ContainerId, ContainerSpec } from '../types/terrarium'

export interface ProfilePoint {
  r: number
  y: number
}

/** Linearly interpolate radius r(y) along a sorted (by y) polyline profile. */
export function sampleProfileRadius(points: readonly ProfilePoint[], y: number): number {
  if (points.length === 0) return 0
  if (y <= points[0].y) return points[0].r
  const last = points[points.length - 1]
  if (y >= last.y) return last.r

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]
    const b = points[i + 1]
    if (y >= a.y && y <= b.y) {
      const span = b.y - a.y
      if (span <= 1e-6) return b.r
      const t = (y - a.y) / span
      return a.r + (b.r - a.r) * t
    }
  }
  return last.r
}

/**
 * Smooth outer profiles for the three lathe glass containers.
 * Defined from bottom outer edge (y = 0) up to the top rim.
 */
export const OPEN_BOWL_OUTER_PROFILE: readonly ProfilePoint[] = [
  { r: 0.68, y: 0.0 },
  { r: 0.88, y: 0.06 },
  { r: 1.08, y: 0.18 },
  { r: 1.25, y: 0.36 },
  { r: 1.36, y: 0.58 },
  { r: 1.40, y: 0.82 },
  { r: 1.37, y: 1.06 },
  { r: 1.29, y: 1.28 },
  { r: 1.18, y: 1.48 },
  { r: 1.09, y: 1.62 },
  { r: 1.06, y: 1.68 },
]

export const CYLINDER_JAR_OUTER_PROFILE: readonly ProfilePoint[] = [
  { r: 0.84, y: 0.0 },
  { r: 0.94, y: 0.05 },
  { r: 0.98, y: 0.16 },
  { r: 0.98, y: 1.72 },
  { r: 0.96, y: 1.88 },
  { r: 0.88, y: 2.02 },
  { r: 0.74, y: 2.14 },
  { r: 0.65, y: 2.24 },
  { r: 0.64, y: 2.36 },
  { r: 0.68, y: 2.43 },
  { r: 0.67, y: 2.46 },
]

export const CLOSED_JAR_OUTER_PROFILE: readonly ProfilePoint[] = [
  { r: 0.84, y: 0.0 },
  { r: 0.94, y: 0.05 },
  { r: 0.98, y: 0.18 },
  { r: 1.00, y: 0.95 },
  { r: 0.97, y: 1.68 },
  { r: 0.90, y: 1.92 },
  { r: 0.76, y: 2.08 },
  { r: 0.69, y: 2.18 },
  { r: 0.69, y: 2.30 },
  { r: 0.73, y: 2.36 },
  { r: 0.72, y: 2.40 },
]

/**
 * Faceted octagonal geometric terrarium profile (circumradius of octagonal rings).
 */
export const GEOMETRIC_OUTER_PROFILE: readonly ProfilePoint[] = [
  { r: 0.92, y: 0.0 },
  { r: 1.28, y: 0.72 },
  { r: 1.12, y: 1.66 },
  { r: 0.44, y: 2.26 },
]

const SUBSTRATE_CLEARANCE = 0.014

export const CONTAINERS: Record<ContainerId, ContainerSpec> = {
  'open-bowl': {
    id: 'open-bowl',
    name: 'Open Glass Bowl',
    subtitle: 'Hand-blown curved open vessel',
    dimensionsLabel: 'Ø 28 cm × 17 cm',
    volumeLabel: '6.2 L',
    baseY: 0.085,
    height: 1.68,
    maxRadius: 1.4,
    wallThickness: 0.045,
    sides: 'round',
    hasLid: false,
    defaultCamera: [3.4, 2.35, 3.6],
    defaultTarget: [0, 0.78, 0],
    getInteriorRadiusAtY: (y: number) =>
      Math.max(0.1, sampleProfileRadius(OPEN_BOWL_OUTER_PROFILE, y) - 0.045 - SUBSTRATE_CLEARANCE),
  },
  'cylinder-jar': {
    id: 'cylinder-jar',
    name: 'Cylindrical Jar',
    subtitle: 'Classic apothecary silhouette',
    dimensionsLabel: 'Ø 20 cm × 25 cm',
    volumeLabel: '5.8 L',
    baseY: 0.09,
    height: 2.46,
    maxRadius: 0.98,
    wallThickness: 0.042,
    sides: 'round',
    hasLid: false,
    defaultCamera: [3.5, 2.45, 3.85],
    defaultTarget: [0, 1.12, 0],
    getInteriorRadiusAtY: (y: number) =>
      Math.max(0.1, sampleProfileRadius(CYLINDER_JAR_OUTER_PROFILE, y) - 0.042 - SUBSTRATE_CLEARANCE),
  },
  'closed-jar': {
    id: 'closed-jar',
    name: 'Corked Closed Jar',
    subtitle: 'Humid self-sustaining ecosystem',
    dimensionsLabel: 'Ø 20 cm × 26 cm',
    volumeLabel: '6.1 L',
    baseY: 0.09,
    height: 2.55,
    maxRadius: 1.0,
    wallThickness: 0.042,
    sides: 'round',
    hasLid: true,
    defaultCamera: [3.6, 2.5, 3.9],
    defaultTarget: [0, 1.16, 0],
    getInteriorRadiusAtY: (y: number) =>
      Math.max(0.1, sampleProfileRadius(CLOSED_JAR_OUTER_PROFILE, y) - 0.042 - SUBSTRATE_CLEARANCE),
  },
  geometric: {
    id: 'geometric',
    name: 'Geometric Wardian',
    subtitle: 'Faceted glass with patinated brass',
    dimensionsLabel: 'Ø 25 cm × 23 cm',
    volumeLabel: '5.4 L',
    baseY: 0.055,
    height: 2.26,
    maxRadius: 1.28,
    wallThickness: 0.028,
    sides: 8,
    hasLid: false,
    defaultCamera: [3.55, 2.3, 3.75],
    defaultTarget: [0, 1.02, 0],
    getInteriorRadiusAtY: (y: number) =>
      Math.max(0.1, sampleProfileRadius(GEOMETRIC_OUTER_PROFILE, y) - 0.028 - SUBSTRATE_CLEARANCE),
  },
}

export const CONTAINER_LIST: ContainerSpec[] = [
  CONTAINERS['open-bowl'],
  CONTAINERS['cylinder-jar'],
  CONTAINERS['closed-jar'],
  CONTAINERS.geometric,
]
