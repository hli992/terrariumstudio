'use client'

import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { CONTAINERS } from '@/assets/containers'
import type { ContainerId } from '@/types/terrarium'

interface CondensationLayerProps {
  containerId: ContainerId
  intensity: number
}

/**
 * Soft water-droplet condensation on the inner glass wall.
 * Matrices are baked before the mesh mounts so instances never flash at the origin.
 */
export function CondensationLayer({ containerId, intensity }: CondensationLayerProps) {
  // Cap count — visual density plateaus well before 70
  const dropletCount = Math.max(0, Math.round(intensity * 40))
  const spec = CONTAINERS[containerId]

  const mesh = useMemo(() => {
    if (dropletCount === 0) return null

    const geo = new THREE.SphereGeometry(1, 4, 4)
    const material = new THREE.MeshStandardMaterial({
      color: '#dcecf0',
      transparent: true,
      opacity: 0.2 + intensity * 0.25,
      roughness: 0.28,
      metalness: 0.04,
      depthWrite: false,
    })
    const instanced = new THREE.InstancedMesh(geo, material, dropletCount)
    instanced.frustumCulled = false
    instanced.raycast = () => null
    instanced.renderOrder = 2

    const dummy = new THREE.Object3D()
    let seed = 421 ^ (containerId.length * 17)
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0
      return seed / 4294967296
    }

    for (let i = 0; i < dropletCount; i++) {
      const t = 0.25 + rand() * 0.55
      const y = spec.baseY + t * (spec.height - spec.baseY - 0.3)
      const angle = rand() * Math.PI * 2
      let radius = Math.max(0.2, spec.getInteriorRadiusAtY(y) - 0.02)
      if (typeof spec.sides === 'number') {
        radius *= Math.cos(Math.PI / spec.sides)
      }

      const x = Math.cos(angle) * radius
      const z = Math.sin(angle) * radius
      if (!Number.isFinite(x) || !Number.isFinite(z) || Math.hypot(x, z) < 0.08) {
        dummy.position.set(0.25, y, 0)
      } else {
        dummy.position.set(x, y, z)
      }

      const size = 0.004 + rand() * 0.008
      dummy.rotation.set(0, -angle, 0)
      dummy.scale.set(size * 0.55, size * 1.15, size * 0.35)
      dummy.updateMatrix()
      if (
        Number.isFinite(dummy.matrix.elements[0]) &&
        Number.isFinite(dummy.matrix.elements[12])
      ) {
        instanced.setMatrixAt(i, dummy.matrix)
      } else {
        dummy.position.set(0.3, y, 0)
        dummy.scale.set(0.004, 0.005, 0.003)
        dummy.rotation.set(0, 0, 0)
        dummy.updateMatrix()
        instanced.setMatrixAt(i, dummy.matrix)
      }
    }

    instanced.instanceMatrix.needsUpdate = true
    instanced.count = dropletCount
    return instanced
  }, [containerId, dropletCount, intensity, spec])

  useEffect(() => {
    return () => {
      if (!mesh) return
      mesh.geometry.dispose()
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose())
      } else {
        mesh.material.dispose()
      }
    }
  }, [mesh])

  if (!mesh) return null
  return <primitive object={mesh} />
}
