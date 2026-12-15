'use client'

import { useAuth } from '@clerk/nextjs'
import { useEffect, useState } from 'react'
import { Check, Globe, Link2, Loader2 } from 'lucide-react'
import {
  fetchTerrariumShare,
  pushProjectToCloud,
  setProjectPublished,
} from '@/lib/cloudSync'
import { captureViewportThumbnail } from '@/lib/export'
import { useProjectStore } from '@/stores/projectStore'

export function PublishShareButton() {
  const { isLoaded, isSignedIn } = useAuth()
  const project = useProjectStore((s) => s.project)
  const [isPublic, setIsPublic] = useState(false)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setIsPublic(false)
      return
    }
    let active = true
    void fetchTerrariumShare(project.id)
      .then((data) => {
        if (active) setIsPublic(data.isPublic)
      })
      .catch(() => {
        if (active) setIsPublic(false)
      })
    return () => {
      active = false
    }
  }, [isLoaded, isSignedIn, project.id])

  if (!isLoaded || !isSignedIn) return null

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/terrarium/${encodeURIComponent(project.id)}`
      : `/terrarium/${encodeURIComponent(project.id)}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setError('Could not copy link')
    }
  }

  const togglePublish = async () => {
    setBusy(true)
    setError(null)
    try {
      await pushProjectToCloud(project)
      const next = !isPublic
      const thumbnailUrl = next ? captureViewportThumbnail() : undefined
      await setProjectPublished(project.id, next, thumbnailUrl ?? undefined)
      setIsPublic(next)
      if (next) await copyLink()
    } catch {
      setError('Publish needs a cloud save — try again')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="relative flex items-center gap-1">
      <button
        type="button"
        disabled={busy}
        onClick={() => void togglePublish()}
        title={isPublic ? 'Unpublish from gallery' : 'Publish to gallery & copy link'}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors disabled:opacity-60 ${
          isPublic
            ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/20 text-[#e6eee6] hover:bg-[#6b8e6e]/30'
            : 'border-white/[0.08] bg-[#1e221e] text-[#dce2da] hover:border-white/[0.15]'
        }`}
      >
        {busy ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Globe className="h-3.5 w-3.5" />
        )}
        <span className="hidden sm:inline">{isPublic ? 'Published' : 'Publish'}</span>
      </button>

      {isPublic && (
        <button
          type="button"
          onClick={() => void copyLink()}
          title="Copy share link"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1e221e] text-[#dce2da] transition-colors hover:border-white/[0.15]"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-[#8ab08d]" />
          ) : (
            <Link2 className="h-3.5 w-3.5" />
          )}
        </button>
      )}

      {error && (
        <span className="absolute top-9 right-0 z-40 max-w-[200px] rounded-md border border-red-500/30 bg-[#1a1212] px-2 py-1 text-[10px] text-red-300">
          {error}
        </span>
      )}
    </div>
  )
}
