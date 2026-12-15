import { NextResponse } from 'next/server'
import { listGalleryProjects } from '@/lib/cloudProjects'

export async function GET() {
  try {
    const items = await listGalleryProjects()
    return NextResponse.json({ items })
  } catch (error) {
    console.error('[api/gallery GET]', error)
    return NextResponse.json({ error: 'Failed to load gallery' }, { status: 500 })
  }
}
