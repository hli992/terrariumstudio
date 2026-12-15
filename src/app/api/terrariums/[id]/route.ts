import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { deleteCloudProject, getPublicTerrarium } from '@/lib/cloudProjects'

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId, isAuthenticated } = await auth()
  const { id } = await context.params

  try {
    const result = await getPublicTerrarium(
      id,
      isAuthenticated && userId ? userId : null
    )
    if (!result) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json({
      project: result.project,
      isPublic: result.isPublic,
      isOwner: result.isOwner,
      thumbnailUrl: result.thumbnailUrl,
    })
  } catch (error) {
    console.error('[api/terrariums/:id GET]', error)
    return NextResponse.json({ error: 'Failed to load project' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { userId, isAuthenticated } = await auth()
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  try {
    const ok = await deleteCloudProject(userId, id)
    if (!ok) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('[api/terrariums/:id DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
