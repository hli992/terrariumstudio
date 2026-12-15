'use client'

import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  createSeededRandom,
  getFernPinnaGeometry,
  getFittoniaLeafTexture,
  getIvyLeafGeometry,
  getOvalLeafGeometry,
  getPileaLeafGeometry,
  getSucculentPetalGeometry,
} from './botanicalGeometry'

interface ModelProps {
  ghost?: boolean
}

function makeLeafMatProps(color: string, ghost?: boolean, roughness = 0.62) {
  return {
    color,
    roughness,
    metalness: 0.02,
    side: THREE.DoubleSide as THREE.Side,
    transparent: Boolean(ghost),
    opacity: ghost ? 0.55 : 1,
    depthWrite: !ghost,
  }
}

/** Procedural arching pinnate fern with InstancedMesh pinnae for high performance at 50+ plants. */
function FernCluster({
  frondCount,
  frondLength,
  leafColor,
  innerColor,
  seed,
  ghost,
}: {
  frondCount: number
  frondLength: number
  leafColor: string
  innerColor: string
  seed: number
  ghost?: boolean
}) {
  const pinnaGeo = useMemo(() => getFernPinnaGeometry(), [])
  const instancedRef = useRef<THREE.InstancedMesh | null>(null)

  const { stems, pinnaInstances } = useMemo(() => {
    const rand = createSeededRandom(seed)
    const stemList: Array<{ angle: number; stemGeo: THREE.TubeGeometry }> = []
    const instances: Array<{ matrix: THREE.Matrix4; color: THREE.Color }> = []

    const outerCol = new THREE.Color(leafColor)
    const innerCol = new THREE.Color(innerColor)
    const frondQuat = new THREE.Quaternion()
    const leafEuler = new THREE.Euler()
    const leafQuat = new THREE.Quaternion()
    const posVec = new THREE.Vector3()
    const scaleVec = new THREE.Vector3()
    const upAxis = new THREE.Vector3(0, 1, 0)

    for (let i = 0; i < frondCount; i++) {
      const isInner = i < Math.floor(frondCount * 0.35)
      const angle = (i / frondCount) * Math.PI * 2 + (rand() - 0.5) * 0.35
      const length = frondLength * (isInner ? 0.62 + rand() * 0.16 : 0.85 + rand() * 0.25)
      const arch = isInner ? 0.26 + rand() * 0.15 : 0.55 + rand() * 0.22

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.01, 0),
        new THREE.Vector3(0, length * 0.52, length * arch * 0.35),
        new THREE.Vector3(0, length * 0.72, length * arch * 0.82),
        new THREE.Vector3(0, length * (isInner ? 0.86 : 0.58), length * arch * 1.15),
      ])
      stemList.push({ angle, stemGeo: new THREE.TubeGeometry(curve, 8, 0.0045, 5, false) })

      frondQuat.setFromAxisAngle(upAxis, angle)
      const pairs = isInner ? 6 : 9
      for (let p = 1; p <= pairs; p++) {
        const t = 0.16 + (p / pairs) * 0.8
        const pt = curve.getPoint(t)
        const tan = curve.getTangent(t)
        const taper = Math.sin(t * Math.PI * 0.88) * (isInner ? 0.82 : 1.05) + 0.22
        const pitch = Math.atan2(tan.y, tan.z)
        const sc = taper * (frondLength / 0.38)

        for (const side of [-1, 1]) {
          posVec.set(pt.x + side * 0.004, pt.y, pt.z).applyQuaternion(frondQuat)
          leafEuler.set(pitch - 0.4, side * 0.35, side * -1.18)
          leafQuat.setFromEuler(leafEuler).premultiply(frondQuat)
          scaleVec.set(sc, sc, sc)

          const m = new THREE.Matrix4().compose(posVec, leafQuat, scaleVec)
          instances.push({
            matrix: m,
            color: isInner ? innerCol : outerCol,
          })
        }
      }
    }

    return { stems: stemList, pinnaInstances: instances }
  }, [frondCount, frondLength, leafColor, innerColor, seed])

  useLayoutEffect(() => {
    const mesh = instancedRef.current
    if (!mesh) return
    for (let i = 0; i < pinnaInstances.length; i++) {
      mesh.setMatrixAt(i, pinnaInstances[i].matrix)
      mesh.setColorAt(i, pinnaInstances[i].color)
    }
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [pinnaInstances])

  return (
    <group>
      {stems.map((frond, idx) => (
        <mesh
          key={idx}
          geometry={frond.stemGeo}
          rotation={[0, frond.angle, 0]}
          castShadow={!ghost}
        >
          <meshStandardMaterial
            color="#3c5a34"
            roughness={0.78}
            transparent={Boolean(ghost)}
            opacity={ghost ? 0.55 : 1}
            depthWrite={!ghost}
          />
        </mesh>
      ))}
      <instancedMesh
        ref={instancedRef}
        args={[pinnaGeo, undefined, pinnaInstances.length]}
        castShadow={!ghost}
        receiveShadow={!ghost}
      >
        <meshStandardMaterial {...makeLeafMatProps('#ffffff', ghost, 0.58)} />
      </instancedMesh>
    </group>
  )
}

export function SmallFernModel({ ghost }: ModelProps) {
  return (
    <FernCluster
      frondCount={9}
      frondLength={0.32}
      leafColor="#4c7a44"
      innerColor="#6b995b"
      seed={11}
      ghost={ghost}
    />
  )
}

export function LargeFernModel({ ghost }: ModelProps) {
  return (
    <FernCluster
      frondCount={13}
      frondLength={0.5}
      leafColor="#3d6a39"
      innerColor="#5d8b4e"
      seed={29}
      ghost={ghost}
    />
  )
}

/** Fittonia nerve plant with bushy stems and veined oval leaves. */
export function FittoniaModel({ ghost }: ModelProps) {
  const leafGeo = useMemo(() => getOvalLeafGeometry(), [])
  const leafTex = useMemo(() => getFittoniaLeafTexture(), [])

  const leaves = useMemo(() => {
    const rand = createSeededRandom(43)
    return Array.from({ length: 16 }, (_, i) => {
      const ring = i < 5 ? 0 : i < 11 ? 1 : 2
      const angle = (i * 2.39996) + (rand() - 0.5) * 0.25
      const r = ring === 0 ? 0.025 : ring === 1 ? 0.065 : 0.1
      const y = ring === 0 ? 0.11 + rand() * 0.03 : ring === 1 ? 0.075 + rand() * 0.025 : 0.035 + rand() * 0.02
      const tilt = ring === 0 ? 0.55 : ring === 1 ? 0.95 : 1.22
      const scale = ring === 0 ? 0.72 + rand() * 0.18 : 0.88 + rand() * 0.25
      return {
        pos: [Math.cos(angle) * r, y, Math.sin(angle) * r] as [number, number, number],
        rotY: -angle + Math.PI / 2,
        tilt,
        scale,
      }
    })
  }, [])

  return (
    <group>
      {/* Compact central stem crown */}
      <mesh position={[0, 0.045, 0]} castShadow={!ghost}>
        <cylinderGeometry args={[0.014, 0.02, 0.09, 7]} />
        <meshStandardMaterial
          color="#3f583c"
          roughness={0.85}
          transparent={Boolean(ghost)}
          opacity={ghost ? 0.55 : 1}
          depthWrite={!ghost}
        />
      </mesh>
      {leaves.map((leaf, i) => (
        <group key={i} position={leaf.pos} rotation={[0, leaf.rotY, 0]}>
          <mesh
            geometry={leafGeo}
            rotation={[leaf.tilt, 0, 0]}
            scale={leaf.scale}
            castShadow={!ghost}
            receiveShadow={!ghost}
          >
            <meshStandardMaterial
              map={leafTex}
              roughness={0.55}
              metalness={0.02}
              side={THREE.DoubleSide}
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

/** Pilea peperomioides with radiating slender petioles and round coin leaves. */
export function PileaModel({ ghost }: ModelProps) {
  const leafGeo = useMemo(() => getPileaLeafGeometry(), [])

  const stems = useMemo(() => {
    const rand = createSeededRandom(67)
    return Array.from({ length: 11 }, (_, i) => {
      const angle = i * 2.39996
      const h = 0.14 + (i % 4) * 0.045 + rand() * 0.03
      const reach = 0.055 + (i / 11) * 0.115
      const endX = Math.cos(angle) * reach
      const endZ = Math.sin(angle) * reach
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(endX * 0.55, h * 0.65, endZ * 0.55),
        new THREE.Vector3(endX, h, endZ),
      ])
      const stemGeo = new THREE.TubeGeometry(curve, 7, 0.0042, 5, false)
      return {
        stemGeo,
        tip: [endX, h, endZ] as [number, number, number],
        leafRot: [-Math.PI / 2 + 0.22 + (rand() - 0.5) * 0.25, 0, angle] as [number, number, number],
        scale: 0.72 + (1 - i / 14) * 0.42,
      }
    })
  }, [])

  return (
    <group>
      <mesh position={[0, 0.04, 0]} castShadow={!ghost}>
        <cylinderGeometry args={[0.015, 0.02, 0.08, 7]} />
        <meshStandardMaterial
          color="#5d4c3b"
          roughness={0.88}
          transparent={Boolean(ghost)}
          opacity={ghost ? 0.55 : 1}
          depthWrite={!ghost}
        />
      </mesh>
      {stems.map((s, idx) => (
        <group key={idx}>
          <mesh geometry={s.stemGeo} castShadow={!ghost}>
            <meshStandardMaterial
              color="#668255"
              roughness={0.75}
              transparent={Boolean(ghost)}
              opacity={ghost ? 0.55 : 1}
              depthWrite={!ghost}
            />
          </mesh>
          <mesh
            geometry={leafGeo}
            position={s.tip}
            rotation={s.leafRot}
            scale={s.scale}
            castShadow={!ghost}
            receiveShadow={!ghost}
          >
            <meshStandardMaterial {...makeLeafMatProps('#5a864e', ghost, 0.46)} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Trailing English Ivy with arching vines and 3-lobed leaves. */
export function IvyModel({ ghost }: ModelProps) {
  const leafGeo = useMemo(() => getIvyLeafGeometry(), [])

  const vines = useMemo(() => {
    const rand = createSeededRandom(83)
    return Array.from({ length: 4 }, (_, vIdx) => {
      const baseAngle = (vIdx / 4) * Math.PI * 2 + 0.3
      const len = 0.28 + rand() * 0.1
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.02, 0),
        new THREE.Vector3(Math.cos(baseAngle) * 0.08, 0.12 + rand() * 0.04, Math.sin(baseAngle) * 0.08),
        new THREE.Vector3(Math.cos(baseAngle + 0.25) * len * 0.72, 0.09, Math.sin(baseAngle + 0.25) * len * 0.72),
        new THREE.Vector3(Math.cos(baseAngle + 0.4) * len, 0.03, Math.sin(baseAngle + 0.4) * len),
      ])
      const vineGeo = new THREE.TubeGeometry(curve, 10, 0.0045, 5, false)
      const leaves = Array.from({ length: 6 }, (_, lIdx) => {
        const t = 0.16 + (lIdx / 5) * 0.8
        const pt = curve.getPoint(t)
        const side = lIdx % 2 === 0 ? 1 : -1
        return {
          pos: [pt.x, pt.y + 0.006, pt.z] as [number, number, number],
          rot: [1.1 + (rand() - 0.5) * 0.3, baseAngle + side * 0.9, side * 0.3] as [number, number, number],
          scale: 0.72 + (1 - t * 0.35) * 0.38,
        }
      })
      return { vineGeo, leaves }
    })
  }, [])

  return (
    <group>
      {vines.map((vine, idx) => (
        <group key={idx}>
          <mesh geometry={vine.vineGeo} castShadow={!ghost}>
            <meshStandardMaterial
              color="#435a38"
              roughness={0.8}
              transparent={Boolean(ghost)}
              opacity={ghost ? 0.55 : 1}
              depthWrite={!ghost}
            />
          </mesh>
          {vine.leaves.map((leaf, lIdx) => (
            <mesh
              key={lIdx}
              geometry={leafGeo}
              position={leaf.pos}
              rotation={leaf.rot}
              scale={leaf.scale}
              castShadow={!ghost}
              receiveShadow={!ghost}
            >
              <meshStandardMaterial
                {...makeLeafMatProps(lIdx % 2 === 0 ? '#3a6237' : '#4a7544', ghost, 0.48)}
              />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** Echeveria-style sculpted succulent rosette arranged in golden-angle phyllotaxis. */
export function SucculentModel({ ghost }: ModelProps) {
  const petalGeo = useMemo(() => getSucculentPetalGeometry(), [])

  const petals = useMemo(() => {
    const count = 24
    const goldenAngle = 2.39996323
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1)
      const angle = i * goldenAngle
      const tilt = 0.22 + t * 1.08
      const scale = 0.45 + t * 0.85
      const y = 0.015 + (1 - t) * 0.025
      const color = t < 0.35 ? '#7ea383' : t < 0.72 ? '#698f73' : '#5b7e68'
      return { angle, tilt, scale, y, color }
    })
  }, [])

  return (
    <group>
      {petals.map((p, idx) => (
        <group key={idx} position={[0, p.y, 0]} rotation={[0, p.angle, 0]}>
          <mesh
            geometry={petalGeo}
            rotation={[p.tilt, 0, 0]}
            scale={p.scale}
            castShadow={!ghost}
            receiveShadow={!ghost}
          >
            <meshStandardMaterial
              color={p.color}
              roughness={0.52}
              metalness={0.04}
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
