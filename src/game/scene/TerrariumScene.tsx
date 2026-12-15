'use client'

import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr, ContactShadows, Grid, PerformanceMonitor } from '@react-three/drei'
import { X } from 'lucide-react'
import * as THREE from 'three'
import { CATALOG_BY_ID } from '@/assets/catalog'
import { CONTAINERS } from '@/assets/containers'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'
import { GlassVessel } from '@/game/containers/GlassVessel'
import { PlacementController } from '@/game/placement/PlacementController'
import { SculptController } from '@/game/placement/SculptController'
import { PlacedObjectsLayer } from '@/game/selection/PlacedObjectsLayer'
import { CondensationLayer } from '@/game/scene/CondensationLayer'
import { SubstrateSystem } from '@/game/terrain/SubstrateSystem'
import { CameraRig } from './Camera'
import { BACKDROP_PALETTE, StudioLighting } from './lighting/StudioLighting'

export function TerrariumScene() {
  // Narrow selectors — avoid re-rendering the Canvas on every project field tick
  const containerId = useProjectStore((s) => s.project.containerId)
  const lidClosed = useProjectStore((s) => s.project.lidClosed)
  const substrateLayers = useProjectStore((s) => s.project.substrateLayers)
  const terrainSculpt = useProjectStore((s) => s.project.terrainSculpt)
  const environment = useProjectStore((s) => s.project.environment)

  const showGrid = useEditorStore((s) => s.showGrid)
  const cameraResetTrigger = useEditorStore((s) => s.cameraResetTrigger)
  const isTransforming = useEditorStore((s) => s.isTransforming)
  const placementAssetId = useEditorStore((s) => s.placementAssetId)
  const activeTool = useEditorStore((s) => s.activeTool)
  const sculptMode = useEditorStore((s) => s.sculptMode)
  const cancelPlacement = useEditorStore((s) => s.cancelPlacement)
  const selectObject = useEditorStore((s) => s.selectObject)
  const setActiveTool = useEditorStore((s) => s.setActiveTool)

  const containerSpec = CONTAINERS[containerId]
  const backdrop = BACKDROP_PALETTE[environment.backdrop]
  const isLightBackdrop = environment.backdrop === 'linen'
  const placingAsset = placementAssetId ? CATALOG_BY_ID[placementAssetId] : null
  const sculpting = activeTool === 'sculpt'

  return (
    <div
      className={`relative h-full w-full select-none ${
        placingAsset || sculpting ? 'cursor-crosshair' : ''
      }`}
    >
      {placingAsset && (
        <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#8ab08d]/40 bg-[#161816]/90 px-4 py-1.5 text-xs text-[#e6eee6] shadow-xl backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-[#8ab08d]" />
            <span>
              Placing <strong className="font-medium">{placingAsset.name}</strong>
              <span className="hidden text-[#97a196] sm:inline">
                {' '}
                · Click soil to place · [ / ] to rotate · Esc to exit
              </span>
            </span>
            <button
              type="button"
              onClick={cancelPlacement}
              className="rounded-full p-0.5 text-[#9aa399] transition-colors hover:bg-white/[0.08] hover:text-white"
              aria-label="Exit placement mode"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {sculpting && (
        <div className="pointer-events-none absolute inset-x-0 top-4 z-20 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#8ab08d]/40 bg-[#161816]/90 px-4 py-1.5 text-xs text-[#e6eee6] shadow-xl backdrop-blur-md">
            <span
              className={`h-2 w-2 rounded-full ${
                sculptMode === 'raise' ? 'bg-[#8ab08d]' : 'bg-[#d4a36a]'
              }`}
            />
            <span>
              Sculpting soil ·{' '}
              <strong className="font-medium">
                {sculptMode === 'raise' ? 'Raise' : 'Lower'}
              </strong>
              <span className="hidden text-[#97a196] sm:inline">
                {' '}
                · Drag over terrain · Esc to exit
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTool('select')}
              className="rounded-full p-0.5 text-[#9aa399] transition-colors hover:bg-white/[0.08] hover:text-white"
              aria-label="Exit sculpt mode"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ fov: 36, near: 0.1, far: 60, position: containerSpec.defaultCamera }}
        performance={{ min: 0.5 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: environment.exposure,
          // Needed for Export PNG; costs a bit of fill-rate
          preserveDrawingBuffer: true,
        }}
        onPointerMissed={() => {
          if (!placementAssetId && !isTransforming && activeTool !== 'sculpt') {
            selectObject(null)
          }
        }}
      >
        <PerformanceMonitor flipflops={3} />
        <AdaptiveDpr />

        <StudioLighting environment={environment} />

        <CameraRig
          defaultPosition={containerSpec.defaultCamera}
          defaultTarget={containerSpec.defaultTarget}
          resetTrigger={cameraResetTrigger}
          enabled={!isTransforming}
        />

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.002, 0]}
          receiveShadow
          raycast={() => null}
        >
          <circleGeometry args={[18, 32]} />
          <meshStandardMaterial
            color={backdrop.floor}
            roughness={0.92}
            metalness={0.02}
          />
        </mesh>

        {environment.showShadows && (
          <ContactShadows
            position={[0, 0.001, 0]}
            opacity={isLightBackdrop ? 0.34 : 0.58}
            scale={6.5}
            blur={1.6}
            far={2.6}
            resolution={256}
            color="#0b0d0b"
          />
        )}

        {showGrid && (
          <Grid
            position={[0, 0.002, 0]}
            args={[10, 10]}
            cellSize={0.25}
            cellThickness={0.5}
            cellColor={isLightBackdrop ? '#b8b3a8' : '#2d332d'}
            sectionSize={1}
            sectionThickness={0.9}
            sectionColor={isLightBackdrop ? '#8c877c' : '#4a574b'}
            fadeDistance={8.5}
            fadeStrength={1.6}
          />
        )}

        <group name="terrarium-root">
          <SubstrateSystem
            containerId={containerId}
            layers={substrateLayers}
            terrainSculpt={terrainSculpt}
          />
          <PlacedObjectsLayer />
          <PlacementController />
          <SculptController />
          <GlassVessel
            containerId={containerId}
            lidClosed={lidClosed}
            glassClarity={environment.glassClarity}
          />
          <CondensationLayer
            containerId={containerId}
            intensity={environment.condensation ?? 0}
          />
        </group>
      </Canvas>
    </div>
  )
}
