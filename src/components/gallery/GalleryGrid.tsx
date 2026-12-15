'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { CONTAINERS } from '@/assets/containers'
import type { GalleryItem } from '@/lib/cloudProjects'

export function GalleryGrid() {
  const [items, setItems] = useState<GalleryItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void fetch('/api/gallery')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load')
        return res.json() as Promise<{ items: GalleryItem[] }>
      })
      .then((data) => {
        if (active) setItems(data.items)
      })
      .catch(() => {
        if (active) setError('Gallery is unavailable right now.')
      })
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return <p className="text-sm text-[#9ea69d]">{error}</p>
  }

  if (!items) {
    return (
      <div className="flex items-center gap-2 text-xs text-[#8d968c]">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#6b8e6e]/30 border-t-[#8ab08d]" />
        Loading gallery…
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.07] bg-[#181b18] px-6 py-14 text-center">
        <p className="text-sm text-[#c5ccc4]">No public terrariums yet.</p>
        <p className="mt-2 text-xs text-[#8d968c]">
          Sign in, build something, then hit Publish in the studio.
        </p>
        <Link
          href="/studio"
          className="mt-5 inline-flex rounded-full bg-[#739676] px-4 py-2 text-xs font-medium text-[#111511] hover:bg-[#86aa89]"
        >
          Open Studio
        </Link>
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const vessel = CONTAINERS[item.containerId]?.name ?? item.containerId
        return (
          <Link
            key={item.id}
            href={`/terrarium/${encodeURIComponent(item.id)}`}
            className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-[#181b18] transition-colors hover:border-[#8ab08d]/35 hover:bg-[#1d211d]"
          >
            <div className="relative aspect-[4/3] bg-[#121412]">
              {item.thumbnailUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.thumbnailUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-[#6e776d]">
                  No preview
                </div>
              )}
            </div>
            <div className="p-4">
              <h2 className="truncate text-sm font-medium text-[#e8ece7] group-hover:text-white">
                {item.name}
              </h2>
              <p className="mt-1 text-[11px] text-[#848d83]">{vessel}</p>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
