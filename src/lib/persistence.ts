import type { TerrariumProject } from '@/types/terrarium'

const DB_NAME = 'terrarium-studio-db'
const DB_VERSION = 1
const STORE_NAME = 'projects'

let dbPromise: Promise<IDBDatabase> | null = null

function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      dbPromise = null
      reject(new Error('IndexedDB is unavailable in this environment.'))
      return
    }
    const request = window.indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' })
        store.createIndex('updatedAt', 'updatedAt', { unique: false })
      }
    }
    request.onsuccess = () => {
      const db = request.result
      db.onclose = () => {
        dbPromise = null
      }
      resolve(db)
    }
    request.onerror = () => {
      dbPromise = null
      reject(request.error ?? new Error('Failed to open IndexedDB'))
    }
  })
  return dbPromise
}

export async function saveProject(project: TerrariumProject): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(project)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save project'))
  })
}

export async function getProject(id: string): Promise<TerrariumProject | null> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(id)
    req.onsuccess = () => resolve((req.result as TerrariumProject | undefined) ?? null)
    req.onerror = () => reject(req.error ?? new Error('Failed to read project'))
  })
}

export async function listProjects(): Promise<TerrariumProject[]> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).getAll()
    req.onsuccess = () => {
      const items = (req.result as TerrariumProject[]) ?? []
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      resolve(items)
    }
    req.onerror = () => reject(req.error ?? new Error('Failed to list projects'))
  })
}

export async function deleteProject(id: string): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete project'))
  })
}

/** Validates an imported JSON payload against the v1 TerrariumProject shape. */
export function parseProjectJson(raw: string): TerrariumProject {
  const parsed: unknown = JSON.parse(raw)
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !('id' in parsed) ||
    !('name' in parsed) ||
    !('containerId' in parsed) ||
    !('substrateLayers' in parsed) ||
    !('placedObjects' in parsed)
  ) {
    throw new Error('Invalid Terrarium Studio project file.')
  }
  const candidate = parsed as TerrariumProject
  if (!Array.isArray(candidate.substrateLayers) || !Array.isArray(candidate.placedObjects)) {
    throw new Error('Project file is missing substrate or object arrays.')
  }
  const defaults = {
    lightingPreset: 'studio' as const,
    backdrop: 'charcoal' as const,
    sunAzimuth: 38,
    exposure: 1.05,
    showShadows: true,
    glassClarity: 0.94,
    condensation: 0.35,
    windSway: 0.65,
  }

  return {
    ...candidate,
    schemaVersion: 1,
    terrainSculpt: Array.isArray(candidate.terrainSculpt) ? candidate.terrainSculpt : [],
    environment: { ...defaults, ...(candidate.environment ?? {}) },
    // Preserve timestamps from cloud/IndexedDB; only mint one for bare imports
    updatedAt:
      typeof candidate.updatedAt === 'string' && candidate.updatedAt.length > 0
        ? candidate.updatedAt
        : new Date().toISOString(),
  }
}
