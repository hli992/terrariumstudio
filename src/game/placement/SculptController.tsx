'use client'

import { useMemo, useRef, useState } from 'react'
import { type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { CONTAINERS } from '@/assets/containers'
import {
  clampPositionToVessel,
  getTerrainSurfaceY,
} from '@/game/placement/constraints'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'

export function SculptController() {
  const activeTool = useEditorStore((s) => s.activeTool)
  const sculptMode = useEditorStore((s) => s.sculptMode)
  const sculptRadius = useEditorStore((s) => s.sculptRadius)
  const sculptStrength = useEditorStore((s) => s.sculptStrength)
  const isTransforming = useEditorStore((s) => s.isTransforming)
  const setIsTransforming = useEditorStore((s) => s.setIsTransforming)

  const containerId = useProjectStore((s) => s.project.containerId)
  const substrateLayers = useProjectStore((s) => s.project.substrateLayers)
  const terrainSculpt = useProjectStore((s) => s.project.terrainSculpt)
  const addSculptStamp = useProjectStore((s) => s.addSculptStamp)

  const [cursor, setCursor] = useState<[number, number, number] | null>(null)
  const paintingRef = useRef(false)
  const strokeStartedRef = useRef(false)
  const lastStampRef = useRef<{ x: number; z: number } | null>(null)

  const centerTerrainY = useMemo(
    () => getTerrainSurfaceY(0, 0, containerId, substrateLayers, terrainSculpt),
    [containerId, substrateLayers, terrainSculpt]
  )

  const spec = CONTAINERS[containerId]

  if (activeTool !== 'sculpt') return null

  const paintAt = (point: THREE.Vector3) => {
    const clamped = clampPositionToVessel(
      [point.x, centerTerrainY, point.z],
      containerId,
      0.05,
      1
    )
    const last = lastStampRef.current
    if (last) {
      const dist = Math.hypot(clamped[0] - last.x, clamped[2] - last.z)
      if (dist < sculptRadius * 0.35) return
    }
    lastStampRef.current = { x: clamped[0], z: clamped[2] }
    const signed = sculptMode === 'raise' ? sculptStrength : -sculptStrength
    const recordHistory = !strokeStartedRef.current
    strokeStartedRef.current = true
    addSculptStamp(
      {
        x: clamped[0],
        z: clamped[2],
        radius: sculptRadius,
        strength: signed,
      },
      recordHistory
    )
  }

  const handleMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const clamped = clampPositionToVessel(
      [e.point.x, centerTerrainY, e.point.z],
      containerId,
      0.05,
      1
    )
    const y = getTerrainSurfaceY(
      clamped[0],
      clamped[2],
      containerId,
      substrateLayers,
      terrainSculpt
    )
    setCursor([clamped[0], y + 0.02, clamped[2]])
    if (paintingRef.current) paintAt(e.point)
  }

  return (
    <group name="sculpt-controller">
      <mesh
        position={[0, centerTerrainY + 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={handleMove}
        onPointerDown={(e) => {
          if (e.button !== 0) return
          e.stopPropagation()
          paintingRef.current = true
          strokeStartedRef.current = false
          lastStampRef.current = null
          if (!isTransforming) setIsTransforming(true)
          paintAt(e.point)
        }}
        onPointerUp={() => {
          paintingRef.current = false
          strokeStartedRef.current = false
          lastStampRef.current = null
          setIsTransforming(false)
        }}
        onPointerOut={() => {
          setCursor(null)
          paintingRef.current = false
          strokeStartedRef.current = false
          setIsTransforming(false)
        }}
      >
        <circleGeometry args={[spec.maxRadius * 1.25, 48]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {cursor && (
        <mesh position={cursor} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[sculptRadius * 0.82, sculptRadius, 40]} />
          <meshBasicMaterial
            color={sculptMode === 'raise' ? '#9bc49e' : '#d4a36a'}
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  )
}
