'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useThree, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'
import { CATALOG_BY_ID } from '@/assets/catalog'
import { CONTAINERS } from '@/assets/containers'
import { AssetModelRenderer } from '@/game/plants/AssetModelRenderer'
import {
  clampPositionToVessel,
  getTerrainSurfaceY,
  snapCoord,
} from '@/game/placement/constraints'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'

export function PlacementController() {
  const placementAssetId = useEditorStore((s) => s.placementAssetId)
  const placementRotationY = useEditorStore((s) => s.placementRotationY)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)

  const containerId = useProjectStore((s) => s.project.containerId)
  const substrateLayers = useProjectStore((s) => s.project.substrateLayers)
  const terrainSculpt = useProjectStore((s) => s.project.terrainSculpt)
  const addPlacedObject = useProjectStore((s) => s.addPlacedObject)

  const { camera, gl } = useThree()
  const [previewPos, setPreviewPos] = useState<[number, number, number] | null>(null)
  const [wasClamped, setWasClamped] = useState(false)
  const dragMovedRef = useRef(false)

  const asset = placementAssetId ? CATALOG_BY_ID[placementAssetId] : null
  const spec = CONTAINERS[containerId]

  const centerTerrainY = useMemo(
    () => getTerrainSurfaceY(0, 0, containerId, substrateLayers, terrainSculpt),
    [containerId, substrateLayers, terrainSculpt]
  )

  useEffect(() => {
    if (!placementAssetId) {
      setPreviewPos(null)
      setWasClamped(false)
    }
  }, [placementAssetId])

  // Support HTML5 drag-and-drop from LeftAssetPanel directly onto the 3D canvas
  useEffect(() => {
    const dom = gl.domElement
    const raycaster = new THREE.Raycaster()
    const ndc = new THREE.Vector2()
    const hitPoint = new THREE.Vector3()

    const handleDrop = (event: DragEvent) => {
      const droppedAssetId = event.dataTransfer?.getData('application/x-terrarium-asset')
      if (!droppedAssetId) return
      const droppedAsset = CATALOG_BY_ID[droppedAssetId]
      if (!droppedAsset?.modelType) return

      event.preventDefault()
      const rect = dom.getBoundingClientRect()
      ndc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      ndc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(ndc, camera)

      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -centerTerrainY)
      if (raycaster.ray.intersectPlane(plane, hitPoint)) {
        const sx = snapCoord(hitPoint.x, snapToGrid)
        const sz = snapCoord(hitPoint.z, snapToGrid)
        const clamped = clampPositionToVessel(
          [sx, centerTerrainY, sz],
          containerId,
          droppedAsset.footprintRadius ?? 0.18,
          droppedAsset.defaultScale ?? 1
        )
        const exactY = getTerrainSurfaceY(
          clamped[0],
          clamped[2],
          containerId,
          substrateLayers,
          terrainSculpt
        )
        const created = addPlacedObject(droppedAssetId, [clamped[0], exactY, clamped[2]])
        if (created) {
          useEditorStore.getState().selectObject(created.id)
        }
      }
    }

    const handleDragOver = (event: DragEvent) => {
      if (event.dataTransfer?.types.includes('application/x-terrarium-asset')) {
        event.preventDefault()
      }
    }

    dom.addEventListener('dragover', handleDragOver)
    dom.addEventListener('drop', handleDrop)
    return () => {
      dom.removeEventListener('dragover', handleDragOver)
      dom.removeEventListener('drop', handleDrop)
    }
  }, [
    gl,
    camera,
    centerTerrainY,
    containerId,
    substrateLayers,
    terrainSculpt,
    snapToGrid,
    addPlacedObject,
  ])

  if (!asset || !asset.modelType) return null

  const computeConstrainedPoint = (
    pt: THREE.Vector3
  ): { pos: [number, number, number]; clampedToRim: boolean } => {
    const sx = snapCoord(pt.x, snapToGrid)
    const sz = snapCoord(pt.z, snapToGrid)
    const clamped = clampPositionToVessel(
      [sx, centerTerrainY, sz],
      containerId,
      asset.footprintRadius ?? 0.18,
      asset.defaultScale ?? 1
    )
    const clampedToRim = Math.hypot(sx - clamped[0], sz - clamped[2]) > 0.04
    const y = getTerrainSurfaceY(
      clamped[0],
      clamped[2],
      containerId,
      substrateLayers,
      terrainSculpt
    )
    return { pos: [clamped[0], y, clamped[2]], clampedToRim }
  }

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    dragMovedRef.current = true
    const { pos, clampedToRim } = computeConstrainedPoint(e.point)
    setPreviewPos(pos)
    setWasClamped(clampedToRim)
  }

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return
    dragMovedRef.current = false
  }

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return
    e.stopPropagation()
    if (e.delta > 6) return
    const { pos } = computeConstrainedPoint(e.point)
    addPlacedObject(asset.id, pos, placementRotationY)
  }

  const ringRadius = Math.max(0.12, (asset.footprintRadius ?? 0.18) * 0.85)

  return (
    <group name="placement-controller">
      <mesh
        position={[0, centerTerrainY + 0.01, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerOut={() => {
          setPreviewPos(null)
          setWasClamped(false)
        }}
      >
        <circleGeometry args={[spec.maxRadius * 1.3, 48]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {previewPos && (
        <group position={previewPos} rotation={[0, placementRotationY, 0]}>
          <AssetModelRenderer modelType={asset.modelType} ghost />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
            <ringGeometry args={[ringRadius * 0.82, ringRadius, 32]} />
            <meshBasicMaterial
              color={wasClamped ? '#d4a36a' : '#9bc49e'}
              transparent
              opacity={0.8}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}
    </group>
  )
}
