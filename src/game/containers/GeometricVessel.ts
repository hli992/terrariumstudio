import * as THREE from 'three'
import { GEOMETRIC_OUTER_PROFILE } from '@/assets/containers'

export interface GeometricVesselParts {
  glassGeometry: THREE.BufferGeometry
  frameEdges: Array<{
    position: [number, number, number]
    quaternion: [number, number, number, number]
    length: number
  }>
}

const SIDES = 8
const OPEN_FRONT_FACE_INDEX = 1

function ringVertex(radius: number, y: number, index: number): THREE.Vector3 {
  const angle = (index / SIDES) * Math.PI * 2 + Math.PI / SIDES
  return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
}

function pushQuad(
  positions: number[],
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  d: THREE.Vector3
) {
  positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  positions.push(a.x, a.y, a.z, c.x, c.y, c.z, d.x, d.y, d.z)
}

/**
 * Builds an octagonal faceted Wardian glass terrarium:
 * - Thin glass panels with inner & outer faces (leaving one front upper facet open)
 * - Solid octagonal glass base
 * - Exact brass frame strut transforms for every polygon edge
 */
export function buildGeometricVesselParts(): GeometricVesselParts {
  const rings = GEOMETRIC_OUTER_PROFILE.map((p) =>
    Array.from({ length: SIDES }, (_, i) => ringVertex(p.r, p.y, i))
  )

  const wallOffset = 0.022
  const innerRings = GEOMETRIC_OUTER_PROFILE.map((p, ringIdx) =>
    Array.from({ length: SIDES }, (_, i) =>
      ringVertex(Math.max(0.05, p.r - wallOffset), ringIdx === 0 ? 0.045 : p.y, i)
    )
  )

  const positions: number[] = []

  // Bottom solid octagonal glass plate (outer bottom & inner floor)
  const centerBottom = new THREE.Vector3(0, 0, 0)
  const centerInnerFloor = new THREE.Vector3(0, 0.045, 0)
  for (let i = 0; i < SIDES; i++) {
    const next = (i + 1) % SIDES
    // Outer bottom (normal pointing -Y)
    const oA = rings[0][i]
    const oB = rings[0][next]
    positions.push(centerBottom.x, centerBottom.y, centerBottom.z, oA.x, oA.y, oA.z, oB.x, oB.y, oB.z)
    // Inner floor (normal pointing +Y)
    const iA = innerRings[0][i]
    const iB = innerRings[0][next]
    positions.push(
      centerInnerFloor.x,
      centerInnerFloor.y,
      centerInnerFloor.z,
      iB.x,
      iB.y,
      iB.z,
      iA.x,
      iA.y,
      iA.z
    )
  }

  // Faceted glass walls across the 3 vertical bands
  for (let band = 0; band < rings.length - 1; band++) {
    for (let i = 0; i < SIDES; i++) {
      // Leave the middle front facet open as the terrarium doorway
      if (band === 1 && i === OPEN_FRONT_FACE_INDEX) continue

      const next = (i + 1) % SIDES
      const o0 = rings[band][i]
      const o1 = rings[band][next]
      const o2 = rings[band + 1][next]
      const o3 = rings[band + 1][i]

      const i0 = innerRings[band][i]
      const i1 = innerRings[band][next]
      const i2 = innerRings[band + 1][next]
      const i3 = innerRings[band + 1][i]

      // Outer pane (outward normal)
      pushQuad(positions, o0, o3, o2, o1)
      // Inner pane (inward normal)
      pushQuad(positions, i0, i1, i2, i3)
    }
  }

  const glassGeometry = new THREE.BufferGeometry()
  glassGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  glassGeometry.computeVertexNormals()

  // Brass solder edges along every ring and vertical rib
  const frameEdges: GeometricVesselParts['frameEdges'] = []
  const up = new THREE.Vector3(0, 1, 0)
  const dir = new THREE.Vector3()
  const mid = new THREE.Vector3()
  const quat = new THREE.Quaternion()

  const addEdge = (a: THREE.Vector3, b: THREE.Vector3) => {
    dir.subVectors(b, a)
    const length = dir.length()
    if (length < 1e-4) return
    mid.addVectors(a, b).multiplyScalar(0.5)
    dir.multiplyScalar(1 / length)
    quat.setFromUnitVectors(up, dir)
    frameEdges.push({
      position: [mid.x, mid.y, mid.z],
      quaternion: [quat.x, quat.y, quat.z, quat.w],
      length: length + 0.012,
    })
  }

  for (let r = 0; r < rings.length; r++) {
    for (let i = 0; i < SIDES; i++) {
      const next = (i + 1) % SIDES
      addEdge(rings[r][i], rings[r][next])
    }
  }
  for (let band = 0; band < rings.length - 1; band++) {
    for (let i = 0; i < SIDES; i++) {
      addEdge(rings[band][i], rings[band + 1][i])
    }
  }

  return { glassGeometry, frameEdges }
}
