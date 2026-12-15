import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'
import { GalleryGrid } from '@/components/gallery/GalleryGrid'

export const metadata: Metadata = {
  title: 'Gallery — Terrarium Studio',
  description: 'Browse public miniature ecosystems from the community.',
}

export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-[#141614] text-[#eceee9]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-85">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1c1f1c] text-[#dce2da]">
            <BrandMark className="h-4.5 w-4.5" />
          </span>
          <span className="text-sm font-medium tracking-tight">Terrarium Studio</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] px-3 py-1.5 text-xs text-[#b8c0b7] hover:border-white/[0.14] hover:text-[#eceee9]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <Link
            href="/studio"
            className="inline-flex items-center rounded-full border border-[#8ab08d]/35 bg-[#6b8e6e]/20 px-3 py-1.5 text-xs font-medium text-[#e6eee6] hover:bg-[#6b8e6e]/30"
          >
            Open Studio
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-20">
        <div className="mb-8 max-w-xl">
          <p className="text-[11px] font-medium tracking-widest text-[#7f8a7f] uppercase">
            Community
          </p>
          <h1 className="font-display mt-1 text-3xl font-normal tracking-tight text-[#f0f2ed]">
            Public terrariums
          </h1>
          <p className="mt-2 text-sm text-[#9ea69d]">
            Published builds anyone can visit. Open one in the studio to remix it as your own.
          </p>
        </div>
        <GalleryGrid />
      </main>
    </div>
  )
}
