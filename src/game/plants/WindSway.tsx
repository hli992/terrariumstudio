'use client'

import { useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface WindSwayProps {
  intensity: number
  seed: number
  children: ReactNode
}

function WindSwayActive({
  intensity,
  seed,
  children,
}: {
  intensity: number
  seed: number
  children: ReactNode
}) {
  const ref = useRef<THREE.Group>(null)

  useFrame(({ clock }) => {
    const group = ref.current
    if (!group) return
    const t = clock.elapsedTime
    const amp = 0.018 * intensity
    group.rotation.x = Math.sin(t * 0.85 + seed) * amp
    group.rotation.z = Math.cos(t * 0.72 + seed * 1.3) * amp * 0.85
  })

  return <group ref={ref}>{children}</group>
}

/** Gentle breeze rotation for foliage — no useFrame cost when intensity is off. */
export function WindSway({ intensity, seed, children }: WindSwayProps) {
  if (intensity < 0.02) return <>{children}</>
  return (
    <WindSwayActive intensity={intensity} seed={seed}>
      {children}
    </WindSwayActive>
  )
}
