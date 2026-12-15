'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { CONTAINER_LIST } from '@/assets/containers'
import type { ContainerId } from '@/types/terrarium'

const TerrariumPreviewCanvas = dynamic(
  () =>
    import('@/game/scene/TerrariumPreviewCanvas').then(
      (mod) => mod.TerrariumPreviewCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-[#161816] text-xs tracking-wide text-[#7c847b]">
        Preparing glass studio…
      </div>
    ),
  }
)

export function LandingHeroPreview() {
  const [containerId, setContainerId] = useState<ContainerId>('geometric')

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-[#161816]">
      <TerrariumPreviewCanvas containerId={containerId} />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4">
        <span className="rounded-full border border-white/[0.08] bg-[#141614]/75 px-3 py-1 text-[11px] tracking-wide text-[#b5bdb4] backdrop-blur-md">
          Interactive 3D Preview · Drag to orbit
        </span>
      </div>

      <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#141614]/80 p-1.5 backdrop-blur-md">
        {CONTAINER_LIST.map((vessel) => {
          const active = vessel.id === containerId
          return (
            <button
              key={vessel.id}
              type="button"
              onClick={() => setContainerId(vessel.id)}
              className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#6b8e6e]/25 text-[#e6eee6] ring-1 ring-[#8ab08d]/40'
                  : 'text-[#9aa299] hover:bg-white/[0.05] hover:text-[#e1e5e0]'
              }`}
            >
              {vessel.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}
