'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import {
  buildOrganicBlobGeometry,
  getBarkTexture,
  getMossTexture,
} from '@/game/plants/botanicalGeometry'

interface ModelProps {
  ghost?: boolean
}

/** Velvety domed Leucobryum cushion moss hummock cluster. */
export function CushionMossModel({ ghost }: ModelProps) {
  const mossTex = useMemo(() => getMossTexture(), [])
  const mounds = useMemo(
    () => [
      { geo: buildOrganicBlobGeometry(0.145, 3, 12, 0.58, 0.14), pos: [0, 0.015, 0] as [number, number, number], color: '#5b8247' },
      { geo: buildOrganicBlobGeometry(0.105, 3, 24, 0.62, 0.16), pos: [0.11, 0.01, 0.06] as [number, number, number], color: '#688f50' },
      { geo: buildOrganicBlobGeometry(0.095, 3, 37, 0.56, 0.15), pos: [-0.095, 0.01, 0.075] as [number, number, number], color: '#4f743e' },
      { geo: buildOrganicBlobGeometry(0.085, 3, 51, 0.6, 0.14), pos: [0.02, 0.008, -0.105] as [number, number, number], color: '#5c8248' },
    ],
    []
  )

  return (
    <group>
      {mounds.map((m, idx) => (
        <mesh
          key={idx}
          geometry={m.geo}
          position={m.pos}
          castShadow={!ghost}
          receiveShadow={!ghost}
        >
          <meshStandardMaterial
            map={mossTex}
            bumpMap={mossTex}
            bumpScale={0.018}
            color={m.color}
            roughness={0.94}
            metalness={0.0}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Low undulating woodland sheet moss carpet. */
export function SheetMossModel({ ghost }: ModelProps) {
  const mossTex = useMemo(() => getMossTexture(), [])
  const patches = useMemo(
    () => [
      { geo: buildOrganicBlobGeometry(0.22, 3, 71, 0.2, 0.16), pos: [0, 0.006, 0] as [number, number, number], color: '#4d713d' },
      { geo: buildOrganicBlobGeometry(0.16, 3, 88, 0.22, 0.18), pos: [0.13, 0.005, -0.07] as [number, number, number], color: '#597f45' },
      { geo: buildOrganicBlobGeometry(0.14, 3, 99, 0.18, 0.15), pos: [-0.12, 0.005, 0.09] as [number, number, number], color: '#446636' },
    ],
    []
  )

  return (
    <group>
      {patches.map((p, idx) => (
        <mesh
          key={idx}
          geometry={p.geo}
          position={p.pos}
          castShadow={!ghost}
          receiveShadow={!ghost}
        >
          <meshStandardMaterial
            map={mossTex}
            bumpMap={mossTex}
            bumpScale={0.014}
            color={p.color}
            roughness={0.95}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Smooth water-worn tumbled river pebble cluster. */
export function RiverStonesModel({ ghost }: ModelProps) {
  const stones = useMemo(
    () => [
      { geo: buildOrganicBlobGeometry(0.115, 2, 111, 0.62, 0.09), pos: [0, 0.04, 0] as [number, number, number], rot: [0.1, 0.4, 0.05] as [number, number, number], color: '#8a867e' },
      { geo: buildOrganicBlobGeometry(0.082, 2, 123, 0.58, 0.08), pos: [0.115, 0.028, 0.055] as [number, number, number], rot: [0.05, 1.2, -0.1] as [number, number, number], color: '#6f6c66' },
      { geo: buildOrganicBlobGeometry(0.072, 2, 137, 0.54, 0.1), pos: [-0.09, 0.024, 0.07] as [number, number, number], rot: [-0.08, 0.8, 0.08] as [number, number, number], color: '#9c968b' },
      { geo: buildOrganicBlobGeometry(0.055, 2, 149, 0.65, 0.08), pos: [-0.04, 0.02, -0.09] as [number, number, number], rot: [0.1, -0.4, 0] as [number, number, number], color: '#787570' },
    ],
    []
  )

  return (
    <group>
      {stones.map((s, idx) => (
        <mesh
          key={idx}
          geometry={s.geo}
          position={s.pos}
          rotation={s.rot}
          castShadow={!ghost}
          receiveShadow={!ghost}
        >
          <meshStandardMaterial
            color={s.color}
            roughness={0.58}
            metalness={0.04}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Layered angular dark mineral slate rock ledges. */
export function SlateRocksModel({ ghost }: ModelProps) {
  const slabs = useMemo(
    () => [
      { geo: buildOrganicBlobGeometry(0.16, 2, 201, 0.42, 0.24), pos: [0, 0.05, 0] as [number, number, number], rot: [0.16, 0.3, -0.18] as [number, number, number], color: '#5a6064' },
      { geo: buildOrganicBlobGeometry(0.125, 2, 215, 0.38, 0.26), pos: [0.06, 0.11, -0.03] as [number, number, number], rot: [-0.14, 1.1, 0.22] as [number, number, number], color: '#4e5458' },
      { geo: buildOrganicBlobGeometry(0.1, 2, 229, 0.35, 0.22), pos: [-0.09, 0.035, 0.08] as [number, number, number], rot: [0.1, -0.5, 0.15] as [number, number, number], color: '#6a7074' },
    ],
    []
  )

  return (
    <group>
      {slabs.map((s, idx) => (
        <mesh
          key={idx}
          geometry={s.geo}
          position={s.pos}
          rotation={s.rot}
          castShadow={!ghost}
          receiveShadow={!ghost}
        >
          <meshStandardMaterial
            color={s.color}
            roughness={0.78}
            metalness={0.06}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Gnarled weathered driftwood root/branch built from curved organic tubes. */
export function DriftwoodModel({ ghost }: ModelProps) {
  const barkTex = useMemo(() => getBarkTexture(), [])

  const tubes = useMemo(() => {
    const mainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.24, 0.02, 0.06),
      new THREE.Vector3(-0.08, 0.08, -0.02),
      new THREE.Vector3(0.08, 0.15, 0.04),
      new THREE.Vector3(0.24, 0.24, -0.06),
    ])
    const fork1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.02, 0.1, 0.0),
      new THREE.Vector3(0.06, 0.22, -0.09),
      new THREE.Vector3(0.12, 0.34, -0.14),
    ])
    const fork2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.12, 0.05, 0.02),
      new THREE.Vector3(-0.18, 0.09, -0.1),
      new THREE.Vector3(-0.22, 0.15, -0.18),
    ])
    return [
      new THREE.TubeGeometry(mainCurve, 18, 0.032, 8, false),
      new THREE.TubeGeometry(fork1, 12, 0.017, 7, false),
      new THREE.TubeGeometry(fork2, 10, 0.014, 7, false),
    ]
  }, [])

  return (
    <group>
      {tubes.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow={!ghost} receiveShadow={!ghost}>
          <meshStandardMaterial
            map={barkTex}
            bumpMap={barkTex}
            bumpScale={0.016}
            color="#7c634d"
            roughness={0.9}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Delicate forked woodland twigs reaching gracefully upward. */
export function SmallBranchesModel({ ghost }: ModelProps) {
  const barkTex = useMemo(() => getBarkTexture(), [])

  const twigs = useMemo(() => {
    const c1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.03, 0.14, 0.02),
      new THREE.Vector3(0.09, 0.28, -0.03),
      new THREE.Vector3(0.14, 0.39, -0.05),
    ])
    const c2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.03, 0.14, 0.02),
      new THREE.Vector3(-0.04, 0.24, 0.08),
      new THREE.Vector3(-0.1, 0.33, 0.11),
    ])
    const c3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.21, -0.01),
      new THREE.Vector3(0.02, 0.31, -0.08),
    ])
    return [
      new THREE.TubeGeometry(c1, 14, 0.01, 6, false),
      new THREE.TubeGeometry(c2, 10, 0.007, 6, false),
      new THREE.TubeGeometry(c3, 8, 0.0055, 6, false),
    ]
  }, [])

  return (
    <group>
      {twigs.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow={!ghost} receiveShadow={!ghost}>
          <meshStandardMaterial
            map={barkTex}
            color="#654f3c"
            roughness={0.92}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Flat weathered garden stepping stones. */
export function SteppingStonesModel({ ghost }: ModelProps) {
  const pavers = useMemo(
    () => [
      { geo: buildOrganicBlobGeometry(0.11, 2, 301, 0.18, 0.12), pos: [-0.09, 0.01, 0.06] as [number, number, number], color: '#8e8980' },
      { geo: buildOrganicBlobGeometry(0.095, 2, 313, 0.18, 0.12), pos: [0.08, 0.01, -0.04] as [number, number, number], color: '#9c978d' },
      { geo: buildOrganicBlobGeometry(0.075, 2, 327, 0.18, 0.12), pos: [0.16, 0.009, 0.09] as [number, number, number], color: '#807b73' },
    ],
    []
  )

  return (
    <group>
      {pavers.map((p, idx) => (
        <mesh key={idx} geometry={p.geo} position={p.pos} castShadow={!ghost} receiveShadow={!ghost}>
          <meshStandardMaterial
            color={p.color}
            roughness={0.85}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
    </group>
  )
}

/** Miniature woodland toadstool mushroom cluster. */
export function WoodlandMushroomsModel({ ghost }: ModelProps) {
  const mushrooms = [
    { pos: [0, 0, 0] as [number, number, number], h: 0.12, r: 0.048, tilt: [0.06, 0, 0.08] as [number, number, number], color: '#b47958' },
    { pos: [0.065, 0, 0.03] as [number, number, number], h: 0.085, r: 0.035, tilt: [-0.08, 0, -0.14] as [number, number, number], color: '#c48966' },
    { pos: [-0.055, 0, 0.04] as [number, number, number], h: 0.065, r: 0.026, tilt: [0.1, 0, 0.16] as [number, number, number], color: '#a66b4c' },
  ]

  return (
    <group>
      {mushrooms.map((m, idx) => (
        <group key={idx} position={m.pos} rotation={m.tilt}>
          <mesh position={[0, m.h * 0.5, 0]} castShadow={!ghost}>
            <cylinderGeometry args={[m.r * 0.22, m.r * 0.32, m.h, 8]} />
            <meshStandardMaterial
              color="#dfd6c5"
              roughness={0.82}
              transparent={Boolean(ghost)}
              opacity={ghost ? 0.55 : 1}
              depthWrite={!ghost}
            />
          </mesh>
          <mesh position={[0, m.h, 0]} scale={[1, 0.55, 1]} castShadow={!ghost} receiveShadow={!ghost}>
            <sphereGeometry args={[m.r, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial
              color={m.color}
              roughness={0.65}
              transparent={Boolean(ghost)}
              opacity={ghost ? 0.55 : 1}
              depthWrite={!ghost}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}
