import * as THREE from 'three'
import {
  CLOSED_JAR_OUTER_PROFILE,
  CONTAINERS,
  CYLINDER_JAR_OUTER_PROFILE,
  OPEN_BOWL_OUTER_PROFILE,
  type ProfilePoint,
} from '@/assets/containers'

/**
 * Builds a closed, double-walled LatheGeometry with smooth outer/inner curvature,
 * rounded top rim, and solid thickened glass base.
 */
export function buildDoubleWalledVessel(
  outerControlPoints: readonly ProfilePoint[],
  wallThickness: number,
  baseY: number,
  radialSegments = 72
): THREE.LatheGeometry {
  const outerVecs = outerControlPoints.map((p) => new THREE.Vector2(p.r, p.y))
  const outerCurve = new THREE.SplineCurve(outerVecs)
  const outerSamples = outerCurve.getPoints(44)

  const points: THREE.Vector2[] = []

  // 1. Flat outer bottom from center axis to first outer point
  points.push(new THREE.Vector2(0.0005, 0))
  points.push(new THREE.Vector2(outerSamples[0].x * 0.85, 0))

  // 2. Smooth outer wall going upward
  for (const pt of outerSamples) {
    points.push(new THREE.Vector2(Math.max(0.001, pt.x), Math.max(0, pt.y)))
  }

  // 3. Rounded glass lip arching from outer rim to inner rim
  const rimOuter = outerSamples[outerSamples.length - 1]
  const rimInnerR = Math.max(0.08, rimOuter.x - wallThickness)
  const lipRadius = wallThickness * 0.5
  const lipCenterR = (rimOuter.x + rimInnerR) * 0.5
  const lipSteps = 8
  for (let i = 1; i < lipSteps; i++) {
    const angle = (i / lipSteps) * Math.PI
    const r = lipCenterR + Math.cos(angle) * lipRadius
    const y = rimOuter.y + Math.sin(angle) * lipRadius * 0.9
    points.push(new THREE.Vector2(r, y))
  }

  // 4. Inner wall going downward to baseY
  const innerSamples: THREE.Vector2[] = []
  for (let i = outerSamples.length - 1; i >= 0; i--) {
    const pt = outerSamples[i]
    if (pt.y <= baseY + 0.015) continue
    // Thicken wall slightly near the base curve for realistic blown-glass weight
    const baseBlend = Math.max(0, 1 - (pt.y - baseY) / 0.3)
    const localThickness = wallThickness + baseBlend * 0.018
    innerSamples.push(new THREE.Vector2(Math.max(0.06, pt.x - localThickness), pt.y))
  }
  points.push(...innerSamples)

  // 5. Inner rounded floor corner to center axis at baseY
  const lastInner = innerSamples[innerSamples.length - 1]
  if (lastInner) {
    points.push(new THREE.Vector2(lastInner.x * 0.92, baseY + 0.006))
    points.push(new THREE.Vector2(lastInner.x * 0.72, baseY))
  }
  points.push(new THREE.Vector2(0.0005, baseY))

  const geometry = new THREE.LatheGeometry(points, radialSegments)
  geometry.computeVertexNormals()
  return geometry
}

export function createOpenBowlGeometry(): THREE.LatheGeometry {
  const spec = CONTAINERS['open-bowl']
  return buildDoubleWalledVessel(OPEN_BOWL_OUTER_PROFILE, spec.wallThickness, spec.baseY, 80)
}

export function createCylinderJarGeometry(): THREE.LatheGeometry {
  const spec = CONTAINERS['cylinder-jar']
  return buildDoubleWalledVessel(CYLINDER_JAR_OUTER_PROFILE, spec.wallThickness, spec.baseY, 72)
}

export function createClosedJarGeometry(): THREE.LatheGeometry {
  const spec = CONTAINERS['closed-jar']
  return buildDoubleWalledVessel(CLOSED_JAR_OUTER_PROFILE, spec.wallThickness, spec.baseY, 72)
}

/**
 * Builds a tapered natural cork stopper lid sized to seat snugly in the Closed Jar neck.
 */
export function createCorkLidGeometry(): THREE.LatheGeometry {
  const profile = [
    new THREE.Vector2(0.001, 2.19),
    new THREE.Vector2(0.60, 2.19),
    new THREE.Vector2(0.625, 2.215),
    new THREE.Vector2(0.648, 2.34),
    new THREE.Vector2(0.665, 2.41),
    new THREE.Vector2(0.735, 2.425),
    new THREE.Vector2(0.75, 2.455),
    new THREE.Vector2(0.742, 2.52),
    new THREE.Vector2(0.71, 2.55),
    new THREE.Vector2(0.001, 2.55),
  ]
  const geo = new THREE.LatheGeometry(profile, 64)
  geo.computeVertexNormals()
  return geo
}

let cachedCorkTexture: THREE.CanvasTexture | null = null

export function getCorkTexture(): THREE.CanvasTexture {
  if (cachedCorkTexture) return cachedCorkTexture

  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#a9845c'
  ctx.fillRect(0, 0, size, size)

  let seed = 777
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }

  for (let i = 0; i < 1800; i++) {
    const x = rand() * size
    const y = rand() * size
    const w = 2 + rand() * 7
    const h = 1.5 + rand() * 4
    const shade = rand()
    if (shade < 0.28) {
      ctx.fillStyle = 'rgba(72, 48, 28, 0.45)'
    } else if (shade < 0.72) {
      ctx.fillStyle = 'rgba(155, 118, 78, 0.5)'
    } else {
      ctx.fillStyle = 'rgba(205, 174, 134, 0.35)'
    }
    ctx.fillRect(x, y, w, h)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  cachedCorkTexture = tex
  return tex
}
