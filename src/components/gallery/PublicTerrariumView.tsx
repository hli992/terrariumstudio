'use client'

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowLeft, Copy, Sparkles } from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'
import { CONTAINERS } from '@/assets/containers'
import { stashCloneForStudio } from '@/lib/cloudSync'
import { createProjectId } from '@/stores/projectStore'
import type { TerrariumProject } from '@/types/terrarium'

const ReadOnlyTerrariumScene = dynamic(
  () =>
    import('@/game/scene/ReadOnlyTerrariumScene').then((m) => m.ReadOnlyTerrariumScene),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center text-xs text-[#8d968c]">
        Loading scene…
      </div>
    ),
  }
)

interface PublicTerrariumViewProps {
  id: string
}

export function PublicTerrariumView({ id }: PublicTerrariumViewProps) {
  const router = useRouter()
  const [project, setProject] = useState<TerrariumProject | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cloning, setCloning] = useState(false)

  useEffect(() => {
    let active = true
    void fetch(`/api/terrariums/${encodeURIComponent(id)}`, { credentials: 'include' })
      .then(async (res) => {
        if (res.status === 404) throw new Error('This terrarium is private or missing.')
        if (!res.ok) throw new Error('Could not load terrarium.')
        return res.json() as Promise<{ project: TerrariumProject }>
      })
      .then((data) => {
        if (active) setProject(data.project)
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Could not load terrarium.')
        }
      })
    return () => {
      active = false
    }
  }, [id])

  const openInStudio = () => {
    if (!project) return
    setCloning(true)
    const clone: TerrariumProject = {
      ...project,
      id: createProjectId(),
      name: `${project.name} (remix)`,
      updatedAt: new Date().toISOString(),
    }
    stashCloneForStudio(clone)
    router.push('/studio')
  }

  const vesselName = project
    ? (CONTAINERS[project.containerId]?.name ?? project.containerId)
    : ''

  return (
    <div className="flex min-h-screen flex-col bg-[#141614] text-[#eceee9]">
      <header className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 sm:px-6">
        <Link href="/gallery" className="flex items-center gap-2.5 transition-opacity hover:opacity-85">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1c1f1c]">
            <BrandMark className="h-4 w-4" />
          </span>
          <span className="hidden text-sm font-medium sm:inline">Terrarium Studio</span>
        </Link>

        <div className="flex items-center gap-2">
          <Link
            href="/gallery"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-[#b8c0b7] hover:border-white/[0.14]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Gallery
          </Link>
          {project && (
            <button
              type="button"
              disabled={cloning}
              onClick={openInStudio}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#739676] px-3 py-1.5 text-xs font-medium text-[#111511] hover:bg-[#86aa89] disabled:opacity-60"
            >
              <Copy className="h-3.5 w-3.5" />
              Open in Studio
            </button>
          )}
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        {error && (
          <div className="flex h-[70vh] flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-sm text-[#c5ccc4]">{error}</p>
            <Link href="/gallery" className="text-xs text-[#8ab08d] hover:underline">
              Back to gallery
            </Link>
          </div>
        )}

        {!error && !project && (
          <div className="flex h-[70vh] items-center justify-center gap-2 text-xs text-[#8d968c]">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#6b8e6e]/30 border-t-[#8ab08d]" />
            Loading…
          </div>
        )}

        {project && (
          <>
            <div className="absolute inset-x-0 top-4 z-10 flex justify-center px-4">
              <div className="flex max-w-lg items-center gap-2 rounded-full border border-white/[0.08] bg-[#161816]/90 px-4 py-2 text-xs backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8ab08d]" />
                <span className="truncate font-medium text-[#e6eee6]">{project.name}</span>
                <span className="hidden text-[#848d83] sm:inline">· {vesselName}</span>
              </div>
            </div>
            <div className="h-[calc(100vh-3.25rem)] w-full">
              <ReadOnlyTerrariumScene project={project} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
