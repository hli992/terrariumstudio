import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import {
  CloudProjectForbiddenError,
  listCloudProjects,
  upsertCloudProject,
} from '@/lib/cloudProjects'
import { parseProjectJson } from '@/lib/persistence'

export async function GET() {
  const { userId, isAuthenticated } = await auth()
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  try {
    const projects = await listCloudProjects(userId)
    return NextResponse.json({ projects })
  } catch (error) {
    console.error('[api/terrariums GET]', error)
    return NextResponse.json({ error: 'Failed to list projects' }, { status: 500 })
  }
}

export async function PUT(request: Request) {
  const { userId, isAuthenticated } = await auth()
  if (!isAuthenticated || !userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await request.text()
    const project = parseProjectJson(body)
    const saved = await upsertCloudProject(userId, project)
    return NextResponse.json({ project: saved })
  } catch (error) {
    if (error instanceof CloudProjectForbiddenError) {
      return NextResponse.json({ error: error.message }, { status: 403 })
    }
    console.error('[api/terrariums PUT]', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to save project' },
      { status: 400 }
    )
  }
}
