import { and, desc, eq } from 'drizzle-orm'
import { getDb } from '@/db'
import { terrariums } from '@/db/schema'
import { parseProjectJson } from '@/lib/persistence'
import type { ContainerId, TerrariumProject } from '@/types/terrarium'

export type GalleryItem = {
  id: string
  name: string
  containerId: ContainerId
  thumbnailUrl: string | null
  updatedAt: string
}

export type PublicTerrarium = {
  project: TerrariumProject
  isPublic: boolean
  isOwner: boolean
  thumbnailUrl: string | null
}

function toRow(project: TerrariumProject, ownerId: string) {
  const { id, name, containerId, schemaVersion, updatedAt, ...data } = project
  return {
    id,
    ownerId,
    name,
    containerId,
    schemaVersion,
    isPublic: false as const,
    data,
    updatedAt,
  }
}

function fromRow(row: typeof terrariums.$inferSelect): TerrariumProject {
  const updatedAt = new Date(row.updatedAt).toISOString()
  return parseProjectJson(
    JSON.stringify({
      id: row.id,
      name: row.name,
      containerId: row.containerId,
      schemaVersion: row.schemaVersion,
      updatedAt: Number.isNaN(Date.parse(updatedAt)) ? row.updatedAt : updatedAt,
      ...row.data,
    })
  )
}

export async function listCloudProjects(ownerId: string): Promise<TerrariumProject[]> {
  const db = getDb()
  const rows = await db
    .select()
    .from(terrariums)
    .where(eq(terrariums.ownerId, ownerId))
    .orderBy(desc(terrariums.updatedAt))
  return rows.map(fromRow)
}

export async function getCloudProject(
  ownerId: string,
  id: string
): Promise<TerrariumProject | null> {
  const db = getDb()
  const rows = await db
    .select()
    .from(terrariums)
    .where(and(eq(terrariums.ownerId, ownerId), eq(terrariums.id, id)))
    .limit(1)
  return rows[0] ? fromRow(rows[0]) : null
}

export async function getPublicTerrarium(
  id: string,
  viewerId?: string | null
): Promise<PublicTerrarium | null> {
  const db = getDb()
  const rows = await db.select().from(terrariums).where(eq(terrariums.id, id)).limit(1)
  const row = rows[0]
  if (!row) return null
  const isOwner = Boolean(viewerId && row.ownerId === viewerId)
  if (!row.isPublic && !isOwner) return null
  return {
    project: fromRow(row),
    isPublic: row.isPublic,
    isOwner,
    thumbnailUrl: row.thumbnailUrl,
  }
}

export async function listGalleryProjects(limit = 48): Promise<GalleryItem[]> {
  const db = getDb()
  const rows = await db
    .select({
      id: terrariums.id,
      name: terrariums.name,
      containerId: terrariums.containerId,
      thumbnailUrl: terrariums.thumbnailUrl,
      updatedAt: terrariums.updatedAt,
    })
    .from(terrariums)
    .where(eq(terrariums.isPublic, true))
    .orderBy(desc(terrariums.updatedAt))
    .limit(limit)

  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    containerId: row.containerId as ContainerId,
    thumbnailUrl: row.thumbnailUrl,
    updatedAt: new Date(row.updatedAt).toISOString(),
  }))
}

export async function setCloudProjectVisibility(
  ownerId: string,
  id: string,
  isPublic: boolean,
  thumbnailUrl?: string | null
): Promise<boolean> {
  const db = getDb()
  const patch: {
    isPublic: boolean
    updatedAt: string
    thumbnailUrl?: string | null
  } = {
    isPublic,
    updatedAt: new Date().toISOString(),
  }
  if (thumbnailUrl !== undefined) {
    patch.thumbnailUrl = thumbnailUrl
  }

  const updated = await db
    .update(terrariums)
    .set(patch)
    .where(and(eq(terrariums.id, id), eq(terrariums.ownerId, ownerId)))
    .returning({ id: terrariums.id })
  return updated.length > 0
}

export class CloudProjectForbiddenError extends Error {
  constructor() {
    super('Terrarium belongs to another account')
    this.name = 'CloudProjectForbiddenError'
  }
}

export async function upsertCloudProject(
  ownerId: string,
  project: TerrariumProject
): Promise<TerrariumProject> {
  const db = getDb()
  const existing = await db
    .select({ ownerId: terrariums.ownerId })
    .from(terrariums)
    .where(eq(terrariums.id, project.id))
    .limit(1)

  if (existing[0] && existing[0].ownerId !== ownerId) {
    throw new CloudProjectForbiddenError()
  }

  const row = toRow(project, ownerId)
  if (existing[0]) {
    await db
      .update(terrariums)
      .set({
        name: row.name,
        containerId: row.containerId,
        schemaVersion: row.schemaVersion,
        data: row.data,
        updatedAt: row.updatedAt,
      })
      .where(and(eq(terrariums.id, project.id), eq(terrariums.ownerId, ownerId)))
  } else {
    await db.insert(terrariums).values(row)
  }
  return project
}

export async function deleteCloudProject(ownerId: string, id: string): Promise<boolean> {
  const db = getDb()
  const deleted = await db
    .delete(terrariums)
    .where(and(eq(terrariums.ownerId, ownerId), eq(terrariums.id, id)))
    .returning({ id: terrariums.id })
  return deleted.length > 0
}
