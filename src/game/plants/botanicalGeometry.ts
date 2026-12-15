import * as THREE from 'three'

/** Deterministic PRNG for reproducible organic variation. */
export function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Gently arches a flat leaf shape along +Z and cups it slightly along X for natural form. */
function curveLeafGeometry(geo: THREE.ShapeGeometry, arch = 0.04, cup = 0.02): THREE.BufferGeometry {
  const pos = geo.attributes.position
  let maxY = 0.001
  for (let i = 0; i < pos.count; i++) {
    maxY = Math.max(maxY, pos.getY(i))
  }
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    // Clamp: ivy silhouette dips below y=0; Math.pow(neg, 1.8) is NaN
    const t = Math.max(0, y / maxY)
    const z = -Math.pow(t, 1.8) * arch + Math.abs(x) * cup
    pos.setZ(i, z)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

let cachedPinnaGeo: THREE.BufferGeometry | null = null
export function getFernPinnaGeometry(): THREE.BufferGeometry {
  if (cachedPinnaGeo) return cachedPinnaGeo
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.018, 0.025, 0.004, 0.068)
  shape.quadraticCurveTo(0, 0.075, -0.004, 0.068)
  shape.quadraticCurveTo(-0.018, 0.025, 0, 0)
  const geo = new THREE.ShapeGeometry(shape, 5)
  cachedPinnaGeo = curveLeafGeometry(geo, 0.012, 0.08)
  return cachedPinnaGeo
}

let cachedOvalLeafGeo: THREE.BufferGeometry | null = null
export function getOvalLeafGeometry(): THREE.BufferGeometry {
  if (cachedOvalLeafGeo) return cachedOvalLeafGeo
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.bezierCurveTo(0.055, 0.018, 0.068, 0.09, 0, 0.145)
  shape.bezierCurveTo(-0.068, 0.09, -0.055, 0.018, 0, 0)
  const geo = new THREE.ShapeGeometry(shape, 8)
  // Normalize UVs to [0,1] for veined leaf textures
  const uv = geo.attributes.uv
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + 0.065) / 0.13, pos.getY(i) / 0.145)
  }
  uv.needsUpdate = true
  cachedOvalLeafGeo = curveLeafGeometry(geo, 0.032, 0.18)
  return cachedOvalLeafGeo
}

let cachedIvyLeafGeo: THREE.BufferGeometry | null = null
export function getIvyLeafGeometry(): THREE.BufferGeometry {
  if (cachedIvyLeafGeo) return cachedIvyLeafGeo
  // Classic 3-lobed English ivy leaf silhouette
  const shape = new THREE.Shape()
  shape.moveTo(0, 0)
  shape.quadraticCurveTo(0.038, -0.005, 0.062, 0.035)
  shape.quadraticCurveTo(0.032, 0.048, 0.028, 0.068)
  shape.quadraticCurveTo(0.016, 0.105, 0, 0.125)
  shape.quadraticCurveTo(-0.016, 0.105, -0.028, 0.068)
  shape.quadraticCurveTo(-0.032, 0.048, -0.062, 0.035)
  shape.quadraticCurveTo(-0.038, -0.005, 0, 0)
  const geo = new THREE.ShapeGeometry(shape, 6)
  cachedIvyLeafGeo = curveLeafGeometry(geo, 0.022, 0.12)
  return cachedIvyLeafGeo
}

let cachedPileaLeafGeo: THREE.BufferGeometry | null = null
export function getPileaLeafGeometry(): THREE.BufferGeometry {
  if (cachedPileaLeafGeo) return cachedPileaLeafGeo
  const geo = new THREE.CircleGeometry(0.068, 20)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const r = Math.hypot(x, y)
    // Gentle peltate cupping
    pos.setZ(i, Math.pow(r / 0.068, 2) * 0.012)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  cachedPileaLeafGeo = geo
  return cachedPileaLeafGeo
}

let cachedSucculentPetalGeo: THREE.BufferGeometry | null = null
export function getSucculentPetalGeometry(): THREE.BufferGeometry {
  if (cachedSucculentPetalGeo) return cachedSucculentPetalGeo
  // Plump tapered echeveria leaf built by deforming a sphere into a fleshy spoon-tip petal
  const geo = new THREE.SphereGeometry(0.045, 10, 10)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i)
    let y = pos.getY(i)
    let z = pos.getZ(i)
    // Shift origin to base of petal along +Y
    y += 0.045
    const t = Math.min(1, Math.max(0, y / 0.09))
    // Widen near upper-mid, taper to a pointed tip
    const widthProfile = Math.sin(t * Math.PI * 0.85) * 1.15 + 0.15
    x *= widthProfile * 0.72
    z *= (0.48 - t * 0.24)
    // Slight inward curve
    z += Math.pow(t, 2) * 0.022
    y *= 1.45
    pos.setXYZ(i, x, y, z)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  cachedSucculentPetalGeo = geo
  return cachedSucculentPetalGeo
}

/** Deforms an icosahedron deterministically for organic moss hummocks or rocks. */
export function buildOrganicBlobGeometry(
  radius: number,
  detail: number,
  seed: number,
  flattenY = 0.6,
  roughnessAmp = 0.16
): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const n1 = Math.sin(x * 7.3 + seed) * Math.cos(y * 6.1 - seed * 0.7) * Math.sin(z * 8.2 + seed * 1.3)
    const n2 = Math.sin((x + z) * 13.5 + seed * 2.1) * 0.45
    const disp = 1 + (n1 * 0.65 + n2 * 0.35) * roughnessAmp
    const ny = y < 0 ? y * flattenY * 0.45 : y * flattenY
    pos.setXYZ(i, x * disp, ny * disp, z * disp)
  }
  pos.needsUpdate = true
  geo.computeVertexNormals()
  return geo
}

// --- Cached procedural CanvasTextures ---

let cachedFittoniaTex: THREE.CanvasTexture | null = null
export function getFittoniaLeafTexture(): THREE.CanvasTexture {
  if (cachedFittoniaTex) return cachedFittoniaTex
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#2d5336'
  ctx.fillRect(0, 0, size, size)

  // Subtle leaf shading gradient
  const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.55)
  grad.addColorStop(0, '#3a6a44')
  grad.addColorStop(1, '#224029')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)

  // Iconic Fittonia pale silver-pink central & branching lateral nerve veins
  ctx.strokeStyle = 'rgba(232, 238, 226, 0.85)'
  ctx.lineWidth = 3.2
  ctx.beginPath()
  ctx.moveTo(size / 2, size)
  ctx.lineTo(size / 2, 8)
  ctx.stroke()

  ctx.lineWidth = 1.6
  for (let i = 1; i <= 6; i++) {
    const y = size - i * 18
    ctx.beginPath()
    ctx.moveTo(size / 2, y)
    ctx.quadraticCurveTo(size * 0.75, y - 8, size * 0.9, y - 20)
    ctx.moveTo(size / 2, y)
    ctx.quadraticCurveTo(size * 0.25, y - 8, size * 0.1, y - 20)
    ctx.stroke()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  cachedFittoniaTex = tex
  return tex
}

let cachedMossTex: THREE.CanvasTexture | null = null
export function getMossTexture(): THREE.CanvasTexture {
  if (cachedMossTex) return cachedMossTex
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const rand = createSeededRandom(901)

  ctx.fillStyle = '#486b3a'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 2200; i++) {
    const x = rand() * size
    const y = rand() * size
    const r = 1 + rand() * 2.4
    const g = Math.floor(85 + rand() * 68)
    const rr = Math.floor(g * (0.62 + rand() * 0.16))
    const b = Math.floor(g * (0.38 + rand() * 0.14))
    ctx.fillStyle = `rgb(${rr},${g},${b})`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 2)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  cachedMossTex = tex
  return tex
}

let cachedBarkTex: THREE.CanvasTexture | null = null
export function getBarkTexture(): THREE.CanvasTexture {
  if (cachedBarkTex) return cachedBarkTex
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const rand = createSeededRandom(551)

  ctx.fillStyle = '#6b5542'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 160; i++) {
    const x = rand() * size
    const w = 1 + rand() * 3.5
    const v = Math.floor(72 + rand() * 48)
    ctx.fillStyle = `rgba(${v + 16},${v},${v - 14},0.55)`
    ctx.fillRect(x, 0, w, size)
  }

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.needsUpdate = true
  cachedBarkTex = tex
  return tex
}
