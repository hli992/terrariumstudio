'use client'

import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import type { EnvironmentSettings, LightingPreset, StudioBackdrop } from '@/types/terrarium'

export const BACKDROP_PALETTE: Record<
  StudioBackdrop,
  { bg: string; floor: string; fog: string; label: string; swatch: string }
> = {
  charcoal: {
    bg: '#161816',
    floor: '#1c1f1c',
    fog: '#161816',
    label: 'Charcoal',
    swatch: '#1f221f',
  },
  slate: {
    bg: '#1b2024',
    floor: '#22282d',
    fog: '#1b2024',
    label: 'Slate',
    swatch: '#2a333b',
  },
  linen: {
    bg: '#e8e5de',
    floor: '#dedad1',
    fog: '#e8e5de',
    label: 'Warm Linen',
    swatch: '#e5e0d5',
  },
}

export const LIGHTING_PRESETS: Record<
  LightingPreset,
  {
    label: string
    keyColor: string
    keyIntensity: number
    fillColor: string
    fillIntensity: number
    hemiSky: string
    hemiGround: string
    hemiIntensity: number
    envIntensity: number
    keyElevation: number
  }
> = {
  studio: {
    label: 'Neutral Studio',
    keyColor: '#fffbf2',
    keyIntensity: 2.35,
    fillColor: '#dce7ef',
    fillIntensity: 0.55,
    hemiSky: '#f4f7f5',
    hemiGround: '#3d3932',
    hemiIntensity: 0.55,
    envIntensity: 0.95,
    keyElevation: 5.4,
  },
  morning: {
    label: 'Morning Window',
    keyColor: '#fff2dc',
    keyIntensity: 2.6,
    fillColor: '#c9dff0',
    fillIntensity: 0.7,
    hemiSky: '#e8f1f8',
    hemiGround: '#433c33',
    hemiIntensity: 0.6,
    envIntensity: 1.05,
    keyElevation: 4.1,
  },
  golden: {
    label: 'Golden Hour',
    keyColor: '#ffd49e',
    keyIntensity: 2.75,
    fillColor: '#b7c7db',
    fillIntensity: 0.45,
    hemiSky: '#ffe7c7',
    hemiGround: '#332920',
    hemiIntensity: 0.48,
    envIntensity: 0.9,
    keyElevation: 2.8,
  },
  overcast: {
    label: 'Soft Overcast',
    keyColor: '#eef3f6',
    keyIntensity: 1.65,
    fillColor: '#dde6ec',
    fillIntensity: 0.85,
    hemiSky: '#e8eef2',
    hemiGround: '#464540',
    hemiIntensity: 0.75,
    envIntensity: 1.15,
    keyElevation: 6.2,
  },
}

interface StudioLightingProps {
  environment: EnvironmentSettings
}

export function StudioLighting({ environment }: StudioLightingProps) {
  const { gl } = useThree()
  const preset = LIGHTING_PRESETS[environment.lightingPreset]
  const backdrop = BACKDROP_PALETTE[environment.backdrop]

  useEffect(() => {
    gl.toneMappingExposure = environment.exposure
  }, [gl, environment.exposure])

  const rad = (environment.sunAzimuth * Math.PI) / 180
  const radius = 5.6
  const keyX = Math.cos(rad) * radius
  const keyZ = Math.sin(rad) * radius

  return (
    <>
      <color attach="background" args={[backdrop.bg]} />
      <fog attach="fog" args={[backdrop.fog, 11, 24]} />

      <hemisphereLight
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />

      <directionalLight
        position={[keyX, preset.keyElevation, keyZ]}
        intensity={preset.keyIntensity}
        color={preset.keyColor}
        castShadow={environment.showShadows}
        shadow-mapSize={[512, 512]}
        shadow-camera-near={0.5}
        shadow-camera-far={18}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      <directionalLight
        position={[-keyX * 0.75, 3.2, -keyZ * 0.75]}
        intensity={preset.fillIntensity}
        color={preset.fillColor}
      />

      {/* Procedural studio softbox HDRI — 128² is enough for glass highlights */}
      <Environment resolution={128} frames={1} environmentIntensity={preset.envIntensity}>
        {/* Overhead softbox — soft + wide so roof facets don't catch a hard white fill */}
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#f2f5f3"
          position={[0, 7, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[12, 10, 1]}
        />
        {/* Soft window wash — keep rects wide so faceted glass doesn't mirror a hard white slab */}
        <Lightformer
          form="rect"
          intensity={1.6}
          color={preset.keyColor}
          position={[6, 3.2, 4]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[5.5, 4.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.2}
          color="#e4f0f5"
          position={[-6, 2.8, -3.5]}
          rotation={[0, (2 * Math.PI) / 3, 0]}
          scale={[4, 3.8, 1]}
        />
        {/* Subtle warm floor bounce */}
        <Lightformer
          form="ring"
          intensity={0.5}
          color="#c7c1b5"
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[10, 10, 1]}
        />
      </Environment>
    </>
  )
}
