'use client'

import { memo, useEffect, useMemo, useRef } from 'react'
import { TransformControls } from '@react-three/drei'
import * as THREE from 'three'
import { CATALOG_BY_ID } from '@/assets/catalog'
import { AssetModelRenderer } from '@/game/plants/AssetModelRenderer'
import { WindSway } from '@/game/plants/WindSway'
import { clampPositionToVessel } from '@/game/placement/constraints'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'
import type { ContainerId, PlacedObject, ToolMode } from '@/types/terrarium'

interface PlacedObjectItemProps {
  obj: PlacedObject
  isSelected: boolean
  isPrimarySelection: boolean
  activeTool: ToolMode
  windSway: number
  containerId: ContainerId
}

function hashSeed(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return ((h >>> 0) % 1000) / 100
}

const PlacedObjectItem = memo(function PlacedObjectItem({
  obj,
  isSelected,
  isPrimarySelection,
  activeTool,
  windSway,
  containerId,
}: PlacedObjectItemProps) {
  const groupRef = useRef<THREE.Group | null>(null)
  const updatePlacedObject = useProjectStore((s) => s.updatePlacedObject)
  const selectObject = useEditorStore((s) => s.selectObject)
  const toggleSelectObject = useEditorStore((s) => s.toggleSelectObject)
  const setIsTransforming = useEditorStore((s) => s.setIsTransforming)
  const placementAssetId = useEditorStore((s) => s.placementAssetId)

  const asset = CATALOG_BY_ID[obj.assetId]

  useEffect(() => {
    const grp = groupRef.current
    if (!grp) return
    grp.position.set(obj.position[0], obj.position[1], obj.position[2])
    grp.rotation.set(obj.rotation[0], obj.rotation[1], obj.rotation[2])
    grp.scale.set(obj.scale[0], obj.scale[1], obj.scale[2])
  }, [obj.position, obj.rotation, obj.scale])

  if (!asset || !asset.modelType) return null

  const showGizmo =
    isPrimarySelection &&
    !obj.locked &&
    !placementAssetId &&
    (activeTool === 'move' || activeTool === 'rotate' || activeTool === 'scale')

  const isFoliage =
    asset.category === 'plants' ||
    asset.category === 'moss' ||
    asset.modelType === 'woodland-mushrooms'

  const gizmoMode =
    activeTool === 'move' ? 'translate' : activeTool === 'rotate' ? 'rotate' : 'scale'

  const ringRadius = Math.max(0.14, (asset.footprintRadius ?? 0.2) * 0.95)
  const model = <AssetModelRenderer modelType={asset.modelType} />

  return (
    <>
      <group
        ref={groupRef}
        name={`placed-${obj.id}`}
        position={obj.position}
        rotation={obj.rotation}
        scale={obj.scale}
        onClick={(e) => {
          if (placementAssetId) return
          e.stopPropagation()
          if (e.shiftKey) {
            toggleSelectObject(obj.id)
          } else {
            selectObject(obj.id)
          }
        }}
      >
        {isFoliage ? (
          <WindSway intensity={windSway} seed={hashSeed(obj.id)}>
            {model}
          </WindSway>
        ) : (
          model
        )}

        {isSelected && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]} raycast={() => null}>
            <ringGeometry args={[ringRadius * 0.86, ringRadius, 24]} />
            <meshBasicMaterial
              color={obj.locked ? '#d4a36a' : '#8ab08d'}
              transparent
              opacity={0.85}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>

      {showGizmo && groupRef.current && (
        <TransformControls
          object={groupRef.current}
          mode={gizmoMode}
          size={0.65}
          onMouseDown={() => setIsTransforming(true)}
          onObjectChange={() => {
            const grp = groupRef.current
            if (!grp) return
            const avgScale = (grp.scale.x + grp.scale.z) * 0.5
            const clamped = clampPositionToVessel(
              [grp.position.x, grp.position.y, grp.position.z],
              containerId,
              asset.footprintRadius ?? 0.18,
              avgScale
            )
            grp.position.set(clamped[0], clamped[1], clamped[2])
          }}
          onMouseUp={() => {
            setIsTransforming(false)
            const grp = groupRef.current
            if (!grp) return
            updatePlacedObject(obj.id, {
              position: [grp.position.x, grp.position.y, grp.position.z],
              rotation: [grp.rotation.x, grp.rotation.y, grp.rotation.z],
              scale: [grp.scale.x, grp.scale.y, grp.scale.z],
            })
          }}
        />
      )}
    </>
  )
})

export function PlacedObjectsLayer() {
  const placedObjects = useProjectStore((s) => s.project.placedObjects)
  const windSway = useProjectStore((s) => s.project.environment.windSway ?? 0.65)
  const containerId = useProjectStore((s) => s.project.containerId)
  const selectedObjectIds = useEditorStore((s) => s.selectedObjectIds)
  const activeTool = useEditorStore((s) => s.activeTool)

  const selectedSet = useMemo(() => new Set(selectedObjectIds), [selectedObjectIds])
  const singleSelectedId = selectedObjectIds.length === 1 ? selectedObjectIds[0] : null

  return (
    <group name="placed-objects-layer">
      {placedObjects.map((obj) => (
        <PlacedObjectItem
          key={obj.id}
          obj={obj}
          isSelected={selectedSet.has(obj.id)}
          isPrimarySelection={obj.id === singleSelectedId}
          activeTool={activeTool}
          windSway={windSway}
          containerId={containerId}
        />
      ))}
    </group>
  )
}
