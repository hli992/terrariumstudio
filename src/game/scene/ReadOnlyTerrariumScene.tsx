'use client'

import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { CATALOG_BY_ID } from '@/assets/catalog'
import { CONTAINERS } from '@/assets/containers'
import { GlassVessel } from '@/game/containers/GlassVessel'
import { AssetModelRenderer } from '@/game/plants/AssetModelRenderer'
import { WindSway } from '@/game/plants/WindSway'
import { CondensationLayer } from '@/game/scene/CondensationLayer'
import { CameraRig } from '@/game/scene/Camera'
import { BACKDROP_PALETTE, StudioLighting } from '@/game/scene/lighting/StudioLighting'
import { SubstrateSystem } from '@/game/terrain/SubstrateSystem'
import type { TerrariumProject } from '@/types/terrarium'

function hashSeed(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return ((h >>> 0) % 1000) / 100
}

interface ReadOnlyTerrariumSceneProps {
  project: TerrariumProject
  autoRotate?: boolean
}

export function ReadOnlyTerrariumScene({
  project,
  autoRotate = true,
}: ReadOnlyTerrariumSceneProps) {
  const spec = CONTAINERS[project.containerId]
  const env = project.environment
  const backdrop = BACKDROP_PALETTE[env.backdrop]
  const wind = env.windSway ?? 0.65

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 36, near: 0.1, far: 60, position: spec.defaultCamera }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: env.exposure,
      }}
    >
      <StudioLighting environment={env} />
      <CameraRig
        defaultPosition={spec.defaultCamera}
        defaultTarget={spec.defaultTarget}
        resetTrigger={0}
        autoRotate={autoRotate}
      />

      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.002, 0]}
        receiveShadow
        raycast={() => null}
      >
        <circleGeometry args={[18, 32]} />
        <meshStandardMaterial color={backdrop.floor} roughness={0.92} metalness={0.02} />
      </mesh>

      {env.showShadows && (
        <ContactShadows
          position={[0, 0.001, 0]}
          opacity={env.backdrop === 'linen' ? 0.34 : 0.58}
          scale={6.5}
          blur={1.6}
          far={2.6}
          resolution={256}
          frames={1}
          color="#0b0d0b"
        />
      )}

      <group>
        <SubstrateSystem
          containerId={project.containerId}
          layers={project.substrateLayers}
          terrainSculpt={project.terrainSculpt}
        />
        {project.placedObjects.map((obj) => {
          const asset = CATALOG_BY_ID[obj.assetId]
          if (!asset?.modelType) return null
          const isFoliage =
            asset.category === 'plants' ||
            asset.category === 'moss' ||
            asset.modelType === 'woodland-mushrooms'
          const model = <AssetModelRenderer modelType={asset.modelType} />
          return (
            <group
              key={obj.id}
              position={obj.position}
              rotation={obj.rotation}
              scale={obj.scale}
            >
              {isFoliage ? (
                <WindSway intensity={wind} seed={hashSeed(obj.id)}>
                  {model}
                </WindSway>
              ) : (
                model
              )}
            </group>
          )
        })}
        <GlassVessel
          containerId={project.containerId}
          lidClosed={project.lidClosed}
          glassClarity={env.glassClarity}
        />
        <CondensationLayer
          containerId={project.containerId}
          intensity={env.condensation ?? 0}
        />
      </group>
    </Canvas>
  )
}
