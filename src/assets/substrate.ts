import * as THREE from 'three'
import type { SubstrateLayer, SubstrateMeta, SubstrateType } from '../types/terrarium'

export const SUBSTRATE_META: Record<SubstrateType, SubstrateMeta> = {
  gravel: {
    type: 'gravel',
    name: 'Drainage Gravel',
    description: 'Washed river pebbles for water drainage',
    swatchColor: '#8B857B',
    defaultThickness: 0.17,
    minThickness: 0.06,
    maxThickness: 0.35,
    roughness: 0.86,
    bumpScale: 0.032,
    undulation: 0.016,
  },
  charcoal: {
    type: 'charcoal',
    name: 'Activated Charcoal',
    description: 'Horticultural carbon filtration bed',
    swatchColor: '#2B2D2F',
    defaultThickness: 0.075,
    minThickness: 0.04,
    maxThickness: 0.2,
    roughness: 0.94,
    bumpScale: 0.028,
    undulation: 0.012,
  },
  soil: {
    type: 'soil',
    name: 'Forest Soil',
    description: 'Organic aerated terrarium loam',
    swatchColor: '#3E3024',
    defaultThickness: 0.26,
    minThickness: 0.08,
    maxThickness: 0.55,
    roughness: 0.96,
    bumpScale: 0.035,
    undulation: 0.048,
  },
  sand: {
    type: 'sand',
    name: 'River Sand',
    description: 'Fine warm mineral accent strata',
    swatchColor: '#C4B18F',
    defaultThickness: 0.09,
    minThickness: 0.04,
    maxThickness: 0.28,
    roughness: 0.9,
    bumpScale: 0.016,
    undulation: 0.026,
  },
}

export const DEFAULT_SUBSTRATE_LAYERS: SubstrateLayer[] = [
  { id: 'layer-gravel', type: 'gravel', thickness: 0.17, enabled: true },
  { id: 'layer-charcoal', type: 'charcoal', thickness: 0.075, enabled: true },
  { id: 'layer-sand', type: 'sand', thickness: 0.08, enabled: false },
  { id: 'layer-soil', type: 'soil', thickness: 0.26, enabled: true },
]

export interface SubstrateTexturePair {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
}

const textureCache = new Map<SubstrateType, SubstrateTexturePair>()

/** Deterministic pseudo-random generator for reproducible procedural textures. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function configureTexture(tex: THREE.CanvasTexture, repeat = 2): THREE.CanvasTexture {
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.needsUpdate = true
  return tex
}

/**
 * Generates and caches procedural albedo + bump CanvasTextures for each substrate type.
 * Runs lazily in the browser so textures are reused across container switches and re-renders.
 */
export function getSubstrateTextures(type: SubstrateType): SubstrateTexturePair {
  const existing = textureCache.get(type)
  if (existing) return existing

  const size = 256
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = size
  colorCanvas.height = size
  const cCtx = colorCanvas.getContext('2d')!

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bCtx = bumpCanvas.getContext('2d')!

  const rand = mulberry32(
    type === 'gravel' ? 101 : type === 'charcoal' ? 202 : type === 'soil' ? 303 : 404
  )

  if (type === 'gravel') {
    cCtx.fillStyle = '#5e5a52'
    cCtx.fillRect(0, 0, size, size)
    bCtx.fillStyle = '#303030'
    bCtx.fillRect(0, 0, size, size)

    const palette = ['#9b9488', '#7d776e', '#b3aba0', '#69645c', '#a89a88', '#86837c']
    for (let i = 0; i < 420; i++) {
      const x = rand() * size
      const y = rand() * size
      const rx = 4 + rand() * 8
      const ry = 3 + rand() * 6
      const rot = rand() * Math.PI
      const color = palette[Math.floor(rand() * palette.length)]
      const shade = Math.floor(150 + rand() * 95)

      // Draw wrapped across tile edges for seamless tiling
      for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
          if (x + ox < -rx || x + ox > size + rx || y + oy < -ry || y + oy > size + ry) continue
          cCtx.save()
          cCtx.translate(x + ox, y + oy)
          cCtx.rotate(rot)
          cCtx.fillStyle = color
          cCtx.beginPath()
          cCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2)
          cCtx.fill()
          cCtx.strokeStyle = 'rgba(25,22,18,0.45)'
          cCtx.lineWidth = 1
          cCtx.stroke()
          cCtx.restore()

          bCtx.save()
          bCtx.translate(x + ox, y + oy)
          bCtx.rotate(rot)
          bCtx.fillStyle = `rgb(${shade},${shade},${shade})`
          bCtx.beginPath()
          bCtx.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2)
          bCtx.fill()
          bCtx.restore()
        }
      }
    }
  } else if (type === 'charcoal') {
    cCtx.fillStyle = '#1b1d1f'
    cCtx.fillRect(0, 0, size, size)
    bCtx.fillStyle = '#252525'
    bCtx.fillRect(0, 0, size, size)

    for (let i = 0; i < 1400; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 1.5 + rand() * 4.2
      const v = Math.floor(24 + rand() * 34)
      const bv = Math.floor(90 + rand() * 140)
      cCtx.fillStyle = `rgb(${v},${v + 1},${v + 3})`
      cCtx.fillRect(x, y, r, r * (0.7 + rand() * 0.6))
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`
      bCtx.fillRect(x, y, r, r)
    }
  } else if (type === 'soil') {
    cCtx.fillStyle = '#33261b'
    cCtx.fillRect(0, 0, size, size)
    bCtx.fillStyle = '#606060'
    bCtx.fillRect(0, 0, size, size)

    for (let i = 0; i < 2400; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 1 + rand() * 3.5
      const tone = rand()
      if (tone > 0.965) {
        // Occasional natural mineral / perlite fleck
        cCtx.fillStyle = 'rgba(205, 198, 185, 0.55)'
      } else {
        const rr = Math.floor(38 + rand() * 42)
        const gg = Math.floor(27 + rand() * 30)
        const bb = Math.floor(18 + rand() * 20)
        cCtx.fillStyle = `rgb(${rr},${gg},${bb})`
      }
      cCtx.beginPath()
      cCtx.arc(x, y, r, 0, Math.PI * 2)
      cCtx.fill()

      const bv = Math.floor(55 + rand() * 165)
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`
      bCtx.fillRect(x, y, r, r)
    }
  } else {
    // Sand
    cCtx.fillStyle = '#c5b18f'
    cCtx.fillRect(0, 0, size, size)
    bCtx.fillStyle = '#808080'
    bCtx.fillRect(0, 0, size, size)

    for (let i = 0; i < 3600; i++) {
      const x = rand() * size
      const y = rand() * size
      const r = 0.8 + rand() * 1.6
      const d = Math.floor((rand() - 0.5) * 44)
      cCtx.fillStyle = `rgb(${196 + d},${176 + d},${142 + d})`
      cCtx.fillRect(x, y, r, r)
      const bv = Math.floor(105 + rand() * 80)
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`
      bCtx.fillRect(x, y, r, r)
    }
  }

  const map = configureTexture(new THREE.CanvasTexture(colorCanvas), type === 'gravel' ? 2.2 : 3)
  map.colorSpace = THREE.SRGBColorSpace
  const bumpMap = configureTexture(new THREE.CanvasTexture(bumpCanvas), type === 'gravel' ? 2.2 : 3)

  const pair = { map, bumpMap }
  textureCache.set(type, pair)
  return pair
}

/**
 * Computes stacked vertical intervals [yBottom, yTop] for all enabled substrate layers.
 * Clamped safely below the container's upper height so layers never overflow.
 */
export interface ComputedSubstrateSlice {
  layer: SubstrateLayer
  yBottom: number
  yTop: number
  isTopmost: boolean
  isBottommost: boolean
}

export function computeSubstrateSlices(
  layers: readonly SubstrateLayer[],
  baseY: number,
  maxFillHeight: number
): ComputedSubstrateSlice[] {
  const enabled = layers.filter((l) => l.enabled && l.thickness > 0)
  const slices: ComputedSubstrateSlice[] = []
  let cursor = baseY

  for (let i = 0; i < enabled.length; i++) {
    const layer = enabled[i]
    const remaining = maxFillHeight - (cursor - baseY)
    if (remaining <= 0.01) break
    const actualThickness = Math.min(layer.thickness, remaining)
    const yBottom = cursor
    const yTop = cursor + actualThickness
    slices.push({
      layer,
      yBottom,
      yTop,
      isTopmost: i === enabled.length - 1,
      isBottommost: i === 0,
    })
    cursor = yTop
  }

  if (slices.length > 0) {
    slices[slices.length - 1].isTopmost = true
  }

  return slices
}
