'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import { CONTAINERS } from '@/assets/containers'
import {
  computeSubstrateSlices,
  getSubstrateTextures,
  SUBSTRATE_META,
  type ComputedSubstrateSlice,
} from '@/assets/substrate'
import { organicHeightOffset, sculptHeightOffset } from '@/game/placement/constraints'
import type {
  ContainerId,
  ContainerSpec,
  SubstrateLayer,
  TerrainSculptStamp,
} from '@/types/terrarium'

interface SubstrateSystemProps {
  containerId: ContainerId
  layers: SubstrateLayer[]
  terrainSculpt?: TerrainSculptStamp[]
}

function surfaceDisp(
  x: number,
  z: number,
  amp: number,
  seed: number,
  radialFrac: number,
  stamps: readonly TerrainSculptStamp[] | undefined,
  applySculpt: boolean
): number {
  return (
    organicHeightOffset(x, z, amp, seed, radialFrac) +
    (applySculpt ? sculptHeightOffset(x, z, stamps) : 0)
  )
}

function buildSubstrateSliceGeometry(
  spec: ContainerSpec,
  slice: ComputedSubstrateSlice,
  seedIndex: number,
  stamps: readonly TerrainSculptStamp[] | undefined
): THREE.BufferGeometry {
  const isPolygon = typeof spec.sides === 'number'
  const radialSegments = isPolygon ? (spec.sides as number) : 64
  const angleOffset = isPolygon ? Math.PI / radialSegments : 0
  const heightSegments = 4
  const topRings = 8

  const meta = SUBSTRATE_META[slice.layer.type]
  const topAmp = slice.isTopmost ? meta.undulation * 1.35 : meta.undulation * 0.55
  const bottomAmp = slice.isBottommost ? 0 : meta.undulation * 0.4
  const seed = seedIndex * 3.1 + 1.4

  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let h = 0; h <= heightSegments; h++) {
    const v = h / heightSegments
    const baseY = slice.yBottom + (slice.yTop - slice.yBottom) * v
    const radius = spec.getInteriorRadiusAtY(baseY)

    for (let s = 0; s <= radialSegments; s++) {
      const u = s / radialSegments
      const angle = ((s % radialSegments) / radialSegments) * Math.PI * 2 + angleOffset
      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius

      const topDisp = surfaceDisp(x, z, topAmp, seed, 1, stamps, slice.isTopmost)
      const botDisp = surfaceDisp(
        x,
        z,
        bottomAmp,
        (seedIndex - 1) * 3.1 + 1.4,
        1,
        stamps,
        false
      )
      const y = baseY + botDisp * (1 - v) + topDisp * v

      positions.push(x, y, z)
      uvs.push(u * 2.5, v * 0.65)
    }
  }

  const stride = radialSegments + 1
  for (let h = 0; h < heightSegments; h++) {
    for (let s = 0; s < radialSegments; s++) {
      const a = h * stride + s
      const b = a + 1
      const c = a + stride
      const d = c + 1
      indices.push(a, c, b)
      indices.push(b, c, d)
    }
  }

  const topRadius = spec.getInteriorRadiusAtY(slice.yTop)
  const topCenterIdx = positions.length / 3
  const centerY =
    slice.yTop + surfaceDisp(0, 0, topAmp, seed, 0, stamps, slice.isTopmost)
  positions.push(0, centerY, 0)
  uvs.push(0.5, 0.5)

  const ringStarts: number[] = []
  for (let ring = 1; ring <= topRings; ring++) {
    const frac = ring / topRings
    ringStarts.push(positions.length / 3)
    for (let s = 0; s < radialSegments; s++) {
      const angle = (s / radialSegments) * Math.PI * 2 + angleOffset
      const r = topRadius * frac
      const x = Math.cos(angle) * r
      const z = Math.sin(angle) * r
      const y =
        slice.yTop + surfaceDisp(x, z, topAmp, seed, frac, stamps, slice.isTopmost)
      positions.push(x, y, z)
      uvs.push(0.5 + (x / (topRadius * 2)) * 1.4, 0.5 + (z / (topRadius * 2)) * 1.4)
    }
  }

  for (let s = 0; s < radialSegments; s++) {
    const next = (s + 1) % radialSegments
    indices.push(topCenterIdx, ringStarts[0] + next, ringStarts[0] + s)
  }
  for (let ring = 0; ring < topRings - 1; ring++) {
    const r0 = ringStarts[ring]
    const r1 = ringStarts[ring + 1]
    for (let s = 0; s < radialSegments; s++) {
      const next = (s + 1) % radialSegments
      indices.push(r0 + s, r0 + next, r1 + s)
      indices.push(r0 + next, r1 + next, r1 + s)
    }
  }

  if (slice.isBottommost) {
    const botRadius = spec.getInteriorRadiusAtY(slice.yBottom)
    const botCenterIdx = positions.length / 3
    positions.push(0, slice.yBottom, 0)
    uvs.push(0.5, 0.5)

    const botRingStart = positions.length / 3
    for (let s = 0; s < radialSegments; s++) {
      const angle = (s / radialSegments) * Math.PI * 2 + angleOffset
      const x = Math.cos(angle) * botRadius
      const z = Math.sin(angle) * botRadius
      positions.push(x, slice.yBottom, z)
      uvs.push(0.5 + x / (botRadius * 2), 0.5 + z / (botRadius * 2))
    }
    for (let s = 0; s < radialSegments; s++) {
      const next = (s + 1) % radialSegments
      indices.push(botCenterIdx, botRingStart + s, botRingStart + next)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

interface SubstrateSliceMeshProps {
  spec: ContainerSpec
  slice: ComputedSubstrateSlice
  index: number
  stamps: readonly TerrainSculptStamp[] | undefined
}

function SubstrateSliceMesh({ spec, slice, index, stamps }: SubstrateSliceMeshProps) {
  const meta = SUBSTRATE_META[slice.layer.type]
  const textures = useMemo(() => getSubstrateTextures(slice.layer.type), [slice.layer.type])

  const geometry = useMemo(
    () => buildSubstrateSliceGeometry(spec, slice, index, stamps),
    // Rebuild when stamp count/strength changes; stringify keeps dependency cheap
    [spec, slice.yBottom, slice.yTop, slice.isTopmost, slice.isBottommost, slice.layer.type, index, stamps]
  )

  return (
    <mesh
      geometry={geometry}
      castShadow={slice.isTopmost}
      receiveShadow
      name={slice.isTopmost ? 'terrain-surface' : `substrate-${slice.layer.type}`}
    >
      <meshStandardMaterial
        map={textures.map}
        bumpMap={textures.bumpMap}
        bumpScale={meta.bumpScale}
        roughness={meta.roughness}
        metalness={0.02}
      />
    </mesh>
  )
}

export function SubstrateSystem({
  containerId,
  layers,
  terrainSculpt,
}: SubstrateSystemProps) {
  const spec = CONTAINERS[containerId]
  const maxFillHeight = spec.height * 0.48

  const slices = useMemo(
    () => computeSubstrateSlices(layers, spec.baseY + 0.004, maxFillHeight),
    [layers, spec.baseY, maxFillHeight]
  )

  return (
    <group name="substrate-system">
      {slices.map((slice, index) => (
        <SubstrateSliceMesh
          key={slice.layer.id}
          spec={spec}
          slice={slice}
          index={index}
          stamps={terrainSculpt}
        />
      ))}
    </group>
  )
}
