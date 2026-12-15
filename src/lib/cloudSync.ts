import type { TerrariumProject } from '@/types/terrarium'
import {
  deleteProject as deleteLocalProject,
  listProjects as listLocalProjects,
  saveProject as saveLocalProject,
} from '@/lib/persistence'

async function readJson<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(text || `Cloud request failed (${res.status})`)
  }
  return res.json() as Promise<T>
}

export async function fetchCloudProjects(): Promise<TerrariumProject[]> {
  const data = await readJson<{ projects: TerrariumProject[] }>(
    await fetch('/api/terrariums', { method: 'GET', credentials: 'include' })
  )
  return data.projects
}

export async function pushProjectToCloud(project: TerrariumProject): Promise<void> {
  await readJson(
    await fetch('/api/terrariums', {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(project),
    })
  )
}

export async function deleteProjectFromCloud(id: string): Promise<void> {
  await readJson(
    await fetch(`/api/terrariums/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'include',
    })
  )
}

export async function fetchTerrariumShare(
  id: string
): Promise<{
  project: TerrariumProject
  isPublic: boolean
  isOwner: boolean
  thumbnailUrl: string | null
}> {
  return readJson(
    await fetch(`/api/terrariums/${encodeURIComponent(id)}`, {
      method: 'GET',
      credentials: 'include',
    })
  )
}

export async function setProjectPublished(
  id: string,
  isPublic: boolean,
  thumbnailUrl?: string | null
): Promise<void> {
  await readJson(
    await fetch(`/api/terrariums/${encodeURIComponent(id)}/publish`, {
      method: 'PATCH',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isPublic, thumbnailUrl }),
    })
  )
}

export const CLONE_STORAGE_KEY = 'terrarium-clone'

export function stashCloneForStudio(project: TerrariumProject): void {
  sessionStorage.setItem(CLONE_STORAGE_KEY, JSON.stringify(project))
}

/** ISO timestamps compare lexicographically; push when remote is missing or older. */
export function shouldPushLocalOverRemote(
  localUpdatedAt: string,
  remoteUpdatedAt: string | undefined
): boolean {
  if (!remoteUpdatedAt) return true
  return localUpdatedAt > remoteUpdatedAt
}

/**
 * One-time local → cloud migration after sign-in.
 * Pushes IndexedDB projects that are new or newer than cloud, then mirrors cloud → IDB.
 */
export async function migrateLocalProjectsToCloud(): Promise<TerrariumProject[]> {
  const [local, remote] = await Promise.all([listLocalProjects(), fetchCloudProjects()])
  const remoteById = new Map(remote.map((p) => [p.id, p]))

  for (const project of local) {
    const existing = remoteById.get(project.id)
    if (!shouldPushLocalOverRemote(project.updatedAt, existing?.updatedAt)) continue
    await pushProjectToCloud(project)
    remoteById.set(project.id, project)
  }

  const merged = await fetchCloudProjects()
  // Mirror cloud into IndexedDB so offline editing still works
  await Promise.all(merged.map((p) => saveLocalProject(p)))
  return merged
}

export async function saveProjectEverywhere(
  project: TerrariumProject,
  signedIn: boolean
): Promise<'local' | 'synced'> {
  await saveLocalProject(project)
  if (!signedIn) return 'local'
  try {
    await pushProjectToCloud(project)
    return 'synced'
  } catch {
    // Keep local copy; UI can show local-only status
    return 'local'
  }
}

export async function deleteProjectEverywhere(
  id: string,
  signedIn: boolean
): Promise<void> {
  await deleteLocalProject(id)
  if (!signedIn) return
  try {
    await deleteProjectFromCloud(id)
  } catch {
    // Local delete still succeeded
  }
}
