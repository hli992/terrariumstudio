'use client'

import dynamic from 'next/dynamic'

const StudioEditor = dynamic(
  () => import('./StudioEditor').then((mod) => mod.StudioEditor),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-[#141614] text-[#9ea69d]">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#6b8e6e]/30 border-t-[#8ab08d]" />
        <p className="text-xs tracking-wide">Loading Terrarium Studio…</p>
      </div>
    ),
  }
)

export function StudioLoader() {
  return <StudioEditor />
}
