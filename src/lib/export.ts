import type { TerrariumProject } from '@/types/terrarium'

function slugifyFilename(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'terrarium'
}

function studioCanvas(): HTMLCanvasElement | null {
  return document.querySelector('canvas')
}

/** JPEG data URL of the viewport for gallery thumbnails (downscaled). */
export function captureViewportThumbnail(
  maxWidth = 640,
  quality = 0.72
): string | null {
  const source = studioCanvas()
  if (!source || source.width < 2 || source.height < 2) return null

  const scale = Math.min(1, maxWidth / source.width)
  const w = Math.max(1, Math.round(source.width * scale))
  const h = Math.max(1, Math.round(source.height * scale))
  const thumb = document.createElement('canvas')
  thumb.width = w
  thumb.height = h
  const ctx = thumb.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(source, 0, 0, w, h)
  const dataUrl = thumb.toDataURL('image/jpeg', quality)
  // shortcut: inline data URLs in Postgres; upgrade to R2 when thumbs regularly exceed ~180KB
  if (dataUrl.length > 180_000) {
    return thumb.toDataURL('image/jpeg', 0.55)
  }
  return dataUrl
}

/** Captures the active WebGL canvas as a PNG download. */
export function exportViewportPng(projectName: string): boolean {
  const canvas = studioCanvas()
  if (!canvas) return false
  const dataUrl = canvas.toDataURL('image/png')
  const link = document.createElement('a')
  link.download = `${slugifyFilename(projectName)}.png`
  link.href = dataUrl
  link.click()
  return true
}

/** Downloads the serializable TerrariumProject JSON for backup or sharing. */
export function exportProjectJson(project: TerrariumProject): void {
  const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.download = `${slugifyFilename(project.name)}.terrarium.json`
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}
