'use client'

import { useMemo } from 'react'
import * as THREE from 'three'

interface ModelProps {
  ghost?: boolean
}

function mat(color: string, ghost?: boolean, roughness = 0.72) {
  return {
    color,
    roughness,
    metalness: 0.02,
    transparent: Boolean(ghost),
    opacity: ghost ? 0.55 : 1,
    depthWrite: !ghost,
  }
}

/** Garden snail with coiled shell and soft foot. */
export function SnailModel({ ghost }: ModelProps) {
  const shellGeo = useMemo(() => {
    const geo = new THREE.TorusGeometry(0.045, 0.028, 10, 18)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      // Flatten coil slightly into a classic snail spiral silhouette
      pos.setXYZ(i, x * 0.95 + z * 0.12, y * 0.78 + 0.02, z * 0.85)
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
    return geo
  }, [])

  return (
    <group>
      <mesh
        geometry={shellGeo}
        position={[0.02, 0.018, 0]}
        rotation={[0.35, 0.4, 0.15]}
      >
        <meshStandardMaterial {...mat('#8b6a4a', ghost, 0.55)} />
      </mesh>
      <mesh position={[-0.02, 0.012, 0]} scale={[1.35, 0.55, 0.7]}>
        <sphereGeometry args={[0.032, 12, 10]} />
        <meshStandardMaterial {...mat('#c4b49a', ghost, 0.82)} />
      </mesh>
      <mesh position={[-0.055, 0.028, 0.008]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial {...mat('#b7a68c', ghost, 0.8)} />
      </mesh>
      {[
        [-0.062, 0.048, 0.01],
        [-0.058, 0.046, -0.008],
      ].map((p, i) => (
        <group key={i} position={p as [number, number, number]}>
          <mesh>
            <cylinderGeometry args={[0.0022, 0.0028, 0.028, 5]} />
            <meshStandardMaterial {...mat('#b7a68c', ghost, 0.8)} />
          </mesh>
          <mesh position={[0, 0.016, 0]}>
            <sphereGeometry args={[0.004, 6, 6]} />
            <meshStandardMaterial {...mat('#3a342c', ghost, 0.5)} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Tiny dart frog perched on the substrate. */
export function DartFrogModel({ ghost }: ModelProps) {
  return (
    <group>
      <mesh position={[0, 0.018, 0]} scale={[1.15, 0.7, 0.85]}>
        <sphereGeometry args={[0.028, 12, 10]} />
        <meshStandardMaterial {...mat('#2f6f8e', ghost, 0.48)} />
      </mesh>
      <mesh position={[0.022, 0.03, 0]} scale={[0.7, 0.65, 0.7]}>
        <sphereGeometry args={[0.016, 10, 8]} />
        <meshStandardMaterial {...mat('#2a6280', ghost, 0.48)} />
      </mesh>
      {[
        [0.03, 0.038, 0.01],
        [0.03, 0.038, -0.01],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <sphereGeometry args={[0.0055, 6, 6]} />
          <meshStandardMaterial {...mat('#1a1a18', ghost, 0.4)} />
        </mesh>
      ))}
      {/* Spots */}
      {[
        [-0.01, 0.028, 0.018],
        [0.005, 0.032, -0.016],
        [-0.018, 0.022, -0.008],
      ].map((p, i) => (
        <mesh key={`s${i}`} position={p as [number, number, number]}>
          <sphereGeometry args={[0.006, 6, 6]} />
          <meshStandardMaterial {...mat('#d4a12e', ghost, 0.45)} />
        </mesh>
      ))}
      {/* Legs */}
      {[
        [-0.02, 0.008, 0.022, 0.4],
        [-0.02, 0.008, -0.022, -0.4],
        [0.012, 0.008, 0.02, 0.25],
        [0.012, 0.008, -0.02, -0.25],
      ].map(([x, y, z, yaw], i) => (
        <mesh
          key={`l${i}`}
          position={[x, y, z]}
          rotation={[0.2, yaw, 0.5]}
         
        >
          <capsuleGeometry args={[0.004, 0.018, 4, 6]} />
          <meshStandardMaterial {...mat('#245a74', ghost, 0.55)} />
        </mesh>
      ))}
    </group>
  )
}

/** Armored isopod (rolly poly) — classic bioactive terrarium cleanup crew. */
export function IsopodModel({ ghost }: ModelProps) {
  const segments = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        x: -0.042 + i * 0.014,
        s: 0.85 + Math.sin((i / 6) * Math.PI) * 0.28,
      })),
    []
  )

  return (
    <group>
      {segments.map((seg, i) => (
        <mesh
          key={i}
          position={[seg.x, 0.014, 0]}
          scale={[0.55, 0.7, seg.s]}
         
        >
          <sphereGeometry args={[0.016, 10, 8]} />
          <meshStandardMaterial {...mat(i % 2 === 0 ? '#6a5a48' : '#5a4c3d', ghost, 0.68)} />
        </mesh>
      ))}
      <mesh position={[0.052, 0.016, 0]} scale={[0.7, 0.65, 0.65]}>
        <sphereGeometry args={[0.012, 8, 8]} />
        <meshStandardMaterial {...mat('#4e4135', ghost, 0.65)} />
      </mesh>
      {[-1, 1].map((side) =>
        [0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={`${side}-${i}`}
            position={[-0.03 + i * 0.016, 0.005, side * 0.018]}
            rotation={[0.4, 0, side * 0.7]}
           
          >
            <cylinderGeometry args={[0.0015, 0.0015, 0.014, 4]} />
            <meshStandardMaterial {...mat('#3d342b', ghost, 0.7)} />
          </mesh>
        ))
      )}
    </group>
  )
}

/** Small stag beetle with glossy elytra. */
export function StagBeetleModel({ ghost }: ModelProps) {
  return (
    <group>
      <mesh position={[0.01, 0.016, 0]} scale={[1.2, 0.55, 0.85]}>
        <sphereGeometry args={[0.022, 12, 10]} />
        <meshStandardMaterial {...mat('#2a2622', ghost, 0.32)} />
      </mesh>
      <mesh position={[-0.02, 0.016, 0]} scale={[0.9, 0.55, 0.75]}>
        <sphereGeometry args={[0.016, 10, 8]} />
        <meshStandardMaterial {...mat('#1f1c19', ghost, 0.35)} />
      </mesh>
      {/* Mandibles */}
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[-0.042, 0.02, side * 0.008]}
          rotation={[0, side * 0.35, side * 0.55]}
         
        >
          <capsuleGeometry args={[0.0028, 0.028, 4, 6]} />
          <meshStandardMaterial {...mat('#3a342e', ghost, 0.4)} />
        </mesh>
      ))}
      {[-1, 1].map((side) =>
        [-0.01, 0.01, 0.028].map((x, i) => (
          <mesh
            key={`${side}-${i}`}
            position={[x, 0.006, side * 0.02]}
            rotation={[0.55, 0, side * (0.5 + i * 0.12)]}
           
          >
            <capsuleGeometry args={[0.0022, 0.02, 3, 5]} />
            <meshStandardMaterial {...mat('#2e2a26', ghost, 0.45)} />
          </mesh>
        ))
      )}
    </group>
  )
}
