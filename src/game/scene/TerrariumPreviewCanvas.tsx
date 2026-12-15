'use client'

import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { CONTAINERS } from '@/assets/containers'
import { DEFAULT_SUBSTRATE_LAYERS } from '@/assets/substrate'
import { DEFAULT_ENVIRONMENT } from '@/stores/projectStore'
import { GlassVessel } from '@/game/containers/GlassVessel'
import { SubstrateSystem } from '@/game/terrain/SubstrateSystem'
import { CameraRig } from './Camera'
import { StudioLighting } from './lighting/StudioLighting'
import type { ContainerId } from '@/types/terrarium'

interface TerrariumPreviewCanvasProps {
  containerId: ContainerId
}

const PREVIEW_LAYERS = DEFAULT_SUBSTRATE_LAYERS.map((l) =>
  l.type === 'sand' ? { ...l, enabled: true, thickness: 0.065 } : l
)

export function TerrariumPreviewCanvas({ containerId }: TerrariumPreviewCanvasProps) {
  const spec = CONTAINERS[containerId]

  return (
    <Canvas
      shadows
      dpr={[1, 1.25]}
      camera={{ fov: 35, near: 0.1, far: 50, position: spec.defaultCamera }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
    >
      <StudioLighting
        environment={{
          ...DEFAULT_ENVIRONMENT,
          lightingPreset: 'morning',
          backdrop: 'charcoal',
          sunAzimuth: 42,
          showShadows: true,
        }}
      />

      <CameraRig
        defaultPosition={spec.defaultCamera}
        defaultTarget={spec.defaultTarget}
        resetTrigger={0}
        autoRotate
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow raycast={() => null}>
        <circleGeometry args={[14, 32]} />
        <meshStandardMaterial color="#1a1d1a" roughness={0.94} metalness={0.02} />
      </mesh>

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.58}
        scale={6}
        blur={1.6}
        far={2.6}
        resolution={128}
        frames={1}
        color="#080a08"
      />

      <group>
        <SubstrateSystem containerId={containerId} layers={PREVIEW_LAYERS} />
        <GlassVessel containerId={containerId} lidClosed glassClarity={0.95} />
      </group>
    </Canvas>
  )
}
