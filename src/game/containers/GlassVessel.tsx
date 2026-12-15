'use client'

import { useMemo } from 'react'
import * as THREE from 'three'
import type { ContainerId } from '@/types/terrarium'
import {
  createClosedJarGeometry,
  createCorkLidGeometry,
  createCylinderJarGeometry,
  createOpenBowlGeometry,
  getCorkTexture,
} from './LatheVessels'
import { buildGeometricVesselParts } from './GeometricVessel'

interface GlassVesselProps {
  containerId: ContainerId
  lidClosed: boolean
  glassClarity: number
}

// Shared BufferGeometries are safe across canvases; Object3D instances are not
let openBowlGeo: THREE.BufferGeometry | null = null
let cylinderJarGeo: THREE.BufferGeometry | null = null
let closedJarGeo: THREE.BufferGeometry | null = null
let corkLidGeo: THREE.BufferGeometry | null = null
let geometricCache: ReturnType<typeof buildGeometricVesselParts> | null = null
let strutGeo: THREE.CylinderGeometry | null = null

function getOpenBowlGeo() {
  return (openBowlGeo ??= createOpenBowlGeometry())
}
function getCylinderJarGeo() {
  return (cylinderJarGeo ??= createCylinderJarGeometry())
}
function getClosedJarGeo() {
  return (closedJarGeo ??= createClosedJarGeometry())
}
function getCorkLidGeo() {
  return (corkLidGeo ??= createCorkLidGeometry())
}
function getGeometricParts() {
  return (geometricCache ??= buildGeometricVesselParts())
}
function getStrutGeo() {
  return (strutGeo ??= new THREE.CylinderGeometry(0.013, 0.013, 1, 6))
}

export function GlassVessel({ containerId, lidClosed, glassClarity }: GlassVesselProps) {
  const brassFrame = useMemo(() => {
    if (containerId !== 'geometric') return null
    const parts = getGeometricParts()
    const material = new THREE.MeshStandardMaterial({
      color: '#594a34',
      metalness: 0.84,
      roughness: 0.32,
      envMapIntensity: 1.2,
    })
    const edges = parts.frameEdges
    const instanced = new THREE.InstancedMesh(getStrutGeo(), material, edges.length)
    instanced.castShadow = false
    instanced.receiveShadow = false
    instanced.raycast = () => null
    const dummy = new THREE.Object3D()
    for (let i = 0; i < edges.length; i++) {
      const edge = edges[i]
      dummy.position.set(edge.position[0], edge.position[1], edge.position[2])
      dummy.quaternion.set(
        edge.quaternion[0],
        edge.quaternion[1],
        edge.quaternion[2],
        edge.quaternion[3]
      )
      dummy.scale.set(1, edge.length, 1)
      dummy.updateMatrix()
      instanced.setMatrixAt(i, dummy.matrix)
    }
    instanced.instanceMatrix.needsUpdate = true
    return instanced
  }, [containerId])

  const glassMaterialProps = useMemo(
    () => ({
      color: '#f2f7f3',
      transmission: Math.min(0.92, Math.max(0.65, glassClarity)),
      opacity: 1,
      transparent: false,
      roughness: 0.06,
      metalness: 0.0,
      ior: 1.5,
      thickness: 0.18,
      attenuationColor: '#d9e8dc',
      attenuationDistance: 4.5,
      // clearcoat is expensive; keep a light coat for rim light only
      clearcoat: 0.35,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.15,
      reflectivity: 0.8,
      side: THREE.FrontSide as THREE.Side,
    }),
    [glassClarity]
  )

  if (containerId === 'geometric' && brassFrame) {
    const parts = getGeometricParts()
    const geometricGlass = {
      ...glassMaterialProps,
      transmission: Math.min(0.68, glassMaterialProps.transmission * 0.78),
      roughness: 0.14,
      thickness: 0.05,
      envMapIntensity: 0.8,
      clearcoat: 0.2,
    }
    return (
      <group name="vessel-geometric">
        <mesh
          geometry={parts.glassGeometry}
          castShadow={false}
          receiveShadow={false}
          raycast={() => null}
        >
          <meshPhysicalMaterial {...geometricGlass} />
        </mesh>
        <primitive object={brassFrame} />
      </group>
    )
  }

  const activeGeo =
    containerId === 'open-bowl'
      ? getOpenBowlGeo()
      : containerId === 'cylinder-jar'
        ? getCylinderJarGeo()
        : getClosedJarGeo()

  return (
    <group name={`vessel-${containerId}`}>
      <mesh
        geometry={activeGeo}
        castShadow={false}
        receiveShadow={false}
        raycast={() => null}
      >
        <meshPhysicalMaterial {...glassMaterialProps} />
      </mesh>

      {containerId === 'closed-jar' && lidClosed && (
        <mesh geometry={getCorkLidGeo()} castShadow={false} receiveShadow name="cork-lid">
          <meshStandardMaterial
            map={getCorkTexture()}
            bumpMap={getCorkTexture()}
            bumpScale={0.015}
            roughness={0.88}
            metalness={0.02}
          />
        </mesh>
      )}
    </group>
  )
}
