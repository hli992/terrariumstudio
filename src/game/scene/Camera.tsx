'use client'

import { type ComponentRef, useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

type OrbitControlsHandle = ComponentRef<typeof OrbitControls>

interface CameraRigProps {
  defaultPosition: [number, number, number]
  defaultTarget: [number, number, number]
  resetTrigger: number
  autoRotate?: boolean
  enabled?: boolean
}

export function CameraRig({
  defaultPosition,
  defaultTarget,
  resetTrigger,
  autoRotate = false,
  enabled = true,
}: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsHandle | null>(null)
  const { camera } = useThree()

  const animatingRef = useRef(false)
  const goalPosRef = useRef(new THREE.Vector3(...defaultPosition))
  const goalTargetRef = useRef(new THREE.Vector3(...defaultTarget))
  const isFirstMount = useRef(true)

  useEffect(() => {
    goalPosRef.current.set(...defaultPosition)
    goalTargetRef.current.set(...defaultTarget)

    if (isFirstMount.current) {
      isFirstMount.current = false
      camera.position.set(...defaultPosition)
      if (controlsRef.current) {
        controlsRef.current.target.set(...defaultTarget)
        controlsRef.current.update()
      }
      return
    }

    animatingRef.current = true
  }, [defaultPosition[0], defaultPosition[1], defaultPosition[2], defaultTarget[0], defaultTarget[1], defaultTarget[2], resetTrigger, camera])

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return
    const alpha = 1 - Math.exp(-delta * 6.5)
    camera.position.lerp(goalPosRef.current, alpha)
    controlsRef.current.target.lerp(goalTargetRef.current, alpha)
    controlsRef.current.update()

    if (
      camera.position.distanceTo(goalPosRef.current) < 0.01 &&
      controlsRef.current.target.distanceTo(goalTargetRef.current) < 0.01
    ) {
      camera.position.copy(goalPosRef.current)
      controlsRef.current.target.copy(goalTargetRef.current)
      controlsRef.current.update()
      animatingRef.current = false
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={enabled}
      enableDamping
      dampingFactor={0.06}
      enablePan={!autoRotate}
      autoRotate={autoRotate}
      autoRotateSpeed={0.65}
      minDistance={2.2}
      maxDistance={9.5}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.03}
      onStart={() => {
        animatingRef.current = false
      }}
    />
  )
}
