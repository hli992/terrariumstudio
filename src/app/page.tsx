import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { CONTAINER_LIST } from '@/assets/containers'
import { BrandMark } from '@/components/layout/BrandMark'
import { LandingHeroPreview } from '@/components/layout/LandingHeroPreview'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#141614] text-[#eceee9]">
      {/* Minimal Header */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1c1f1c] text-[#dce2da]">
            <BrandMark className="h-4.5 w-4.5" />
          </span>
          <span className="text-sm font-medium tracking-tight text-[#eceee9]">
            Terrarium Studio
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/gallery"
            className="inline-flex items-center rounded-full border border-white/[0.08] px-4 py-2 text-xs font-medium text-[#b8c0b7] transition-colors hover:border-white/[0.14] hover:text-[#eceee9]"
          >
            Gallery
          </Link>
          <Link
            href="/studio"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#1c1f1c] px-4 py-2 text-xs font-medium text-[#e4eae3] transition-colors hover:border-[#8ab08d]/45 hover:bg-[#232823]"
          >
            <span>Open Studio</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#8ab08d]" />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-6xl px-6 pt-4 pb-20">
        <section className="grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#1a1d1a] px-3 py-1 text-[11px] tracking-wide text-[#9db39f]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#8ab08d]" />
              No account needed · guest mode
            </div>

            <h1 className="font-display text-4xl leading-[1.12] font-normal tracking-tight text-[#f0f2ed] sm:text-5xl">
              Craft quiet worlds under glass.
            </h1>

            <p className="max-w-md text-sm leading-relaxed text-[#9ea69d] sm:text-base">
              Choose hand-blown vessels, layer drainage gravel, charcoal, and organic forest loam, and shape miniature ecosystems in real-time 3D light.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2.5 rounded-full bg-[#739676] px-6 py-3 text-sm font-medium text-[#111511] transition-colors hover:bg-[#86aa89]"
              >
                <span>Start Building</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-xs text-[#7c857b]">
                No account needed · Runs in your browser
              </span>
            </div>
          </div>

          <div className="h-[460px] w-full sm:h-[520px] lg:col-span-7">
            <LandingHeroPreview />
          </div>
        </section>

        {/* Vessel Styles Showcase */}
        <section className="mt-20 border-t border-white/[0.07] pt-12">
          <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium tracking-widest text-[#7f8a7f] uppercase">
                Vessel Collection
              </p>
              <h2 className="font-display mt-1 text-2xl font-normal text-[#eceee9]">
                Four sculptural glass silhouettes
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[#8d968c]">
              Every vessel is procedurally modelled with physical glass refraction, wall thickness, and a conforming interior volume.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CONTAINER_LIST.map((vessel) => (
              <Link
                key={vessel.id}
                href={`/studio?vessel=${vessel.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-white/[0.07] bg-[#181b18] p-5 transition-colors hover:border-[#8ab08d]/35 hover:bg-[#1d211d]"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-[#7c857b]">
                    <span>{vessel.dimensionsLabel}</span>
                    <span className="font-mono">{vessel.volumeLabel}</span>
                  </div>
                  <h3 className="mt-3 text-sm font-medium text-[#e8ece7] transition-colors group-hover:text-white">
                    {vessel.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#8d968c]">
                    {vessel.subtitle}
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-1.5 text-xs text-[#8ab08d] opacity-80 transition-opacity group-hover:opacity-100">
                  <span>Open in Studio</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}
