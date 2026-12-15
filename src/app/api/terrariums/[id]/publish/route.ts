import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { setCloudProjectVisibility } from '@/lib/cloudProjects'

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId, isAuthenticated } = await auth()
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  try {
    const body = (await request.json()) as {
      isPublic?: unknown
      thumbnailUrl?: unknown
    }
    if (typeof body.isPublic !== 'boolean') {
      return NextResponse.json({ error: 'isPublic boolean required' }, { status: 400 })
    }
    const thumbnailUrl =
      body.thumbnailUrl === null
        ? null
        : typeof body.thumbnailUrl === 'string'
          ? body.thumbnailUrl
          : undefined

    if (thumbnailUrl && thumbnailUrl.length > 250_000) {
      return NextResponse.json({ error: 'Thumbnail too large' }, { status: 400 })
    }

    const ok = await setCloudProjectVisibility(userId, id, body.isPublic, thumbnailUrl)
    if (!ok) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true, isPublic: body.isPublic })
  } catch (error) {
    console.error('[api/terrariums/:id/publish]', error)
    return NextResponse.json({ error: 'Failed to update visibility' }, { status: 500 })
  }
}
