import { create } from 'zustand'
import { CATALOG_BY_ID } from '../assets/catalog'
import { DEFAULT_SUBSTRATE_LAYERS, SUBSTRATE_META } from '../assets/substrate'
import { clampPositionToVessel, getTerrainSurfaceY } from '../game/placement/constraints'
import type {
  ContainerId,
  EnvironmentSettings,
  PlacedObject,
  SubstrateLayer,
  SubstrateType,
  TerrainSculptStamp,
  TerrariumProject,
} from '../types/terrarium'

export const DEFAULT_ENVIRONMENT: EnvironmentSettings = {
  lightingPreset: 'studio',
  backdrop: 'charcoal',
  sunAzimuth: 38,
  exposure: 1.05,
  showShadows: true,
  glassClarity: 0.94,
  condensation: 0.35,
  windSway: 0.65,
}

const MAX_HISTORY = 50

let objectIdCounter = 1
function createObjectId(): string {
  const rand = Math.random().toString(36).slice(2, 6)
  return `obj-${Date.now().toString(36)}-${objectIdCounter++}-${rand}`
}

export function createProjectId(): string {
  const rand = Math.random().toString(36).slice(2, 7)
  return `proj-${Date.now().toString(36)}-${rand}`
}

export function createBlankProject(
  name = 'Mossy Apothecary',
  containerId: ContainerId = 'geometric'
): TerrariumProject {
  return {
    id: createProjectId(),
    schemaVersion: 1,
    name,
    containerId,
    lidClosed: true,
    substrateLayers: DEFAULT_SUBSTRATE_LAYERS.map((l) => ({ ...l })),
    terrainSculpt: [],
    environment: { ...DEFAULT_ENVIRONMENT },
    placedObjects: [],
    updatedAt: new Date().toISOString(),
  }
}

interface ProjectSnapshot {
  containerId: ContainerId
  lidClosed: boolean
  substrateLayers: SubstrateLayer[]
  terrainSculpt: TerrainSculptStamp[]
  placedObjects: PlacedObject[]
}

function captureSnapshot(project: TerrariumProject): ProjectSnapshot {
  return {
    containerId: project.containerId,
    lidClosed: project.lidClosed,
    substrateLayers: project.substrateLayers.map((l) => ({ ...l })),
    terrainSculpt: (project.terrainSculpt ?? []).map((s) => ({ ...s })),
    placedObjects: project.placedObjects.map((o) => ({
      ...o,
      position: [...o.position] as [number, number, number],
      rotation: [...o.rotation] as [number, number, number],
      scale: [...o.scale] as [number, number, number],
      customProperties: o.customProperties ? { ...o.customProperties } : undefined,
    })),
  }
}

function pushPast(past: ProjectSnapshot[], snapshot: ProjectSnapshot): ProjectSnapshot[] {
  const next = [...past, snapshot]
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next
}

type HistorySlice = {
  project: TerrariumProject
  past: ProjectSnapshot[]
  future: ProjectSnapshot[]
}

/** Apply a project mutation, optionally pushing undo history. Return false from mutate for a no-op. */
function withHistory(
  s: HistorySlice,
  mutate: (project: TerrariumProject) => TerrariumProject | false,
  recordHistory = true
): HistorySlice {
  const next = mutate(s.project)
  if (next === false) return s
  const project = { ...next, updatedAt: new Date().toISOString() }
  if (!recordHistory) {
    return { project, past: s.past, future: s.future }
  }
  return {
    past: pushPast(s.past, captureSnapshot(s.project)),
    future: [],
    project,
  }
}

interface ProjectState {
  project: TerrariumProject
  past: ProjectSnapshot[]
  future: ProjectSnapshot[]

  loadProject: (project: TerrariumProject) => void
  createNewProject: (name?: string, containerId?: ContainerId) => TerrariumProject
  undo: () => void
  redo: () => void

  setProjectName: (name: string) => void
  setContainer: (containerId: ContainerId) => void
  toggleLid: () => void
  toggleSubstrateLayer: (layerId: string) => void
  setSubstrateThickness: (layerId: string, thickness: number) => void
  enableSubstrateType: (type: SubstrateType) => void
  resetSubstrateDefaults: () => void
  updateEnvironment: (patch: Partial<EnvironmentSettings>) => void
  addSculptStamp: (stamp: TerrainSculptStamp, recordHistory?: boolean) => void
  clearTerrainSculpt: () => void

  addPlacedObject: (
    assetId: string,
    position: [number, number, number],
    rotationY?: number
  ) => PlacedObject | null
  updatePlacedObject: (
    id: string,
    patch: Partial<Omit<PlacedObject, 'id' | 'assetId'>>,
    recordHistory?: boolean
  ) => void
  removePlacedObject: (id: string) => void
  removePlacedObjects: (ids: string[]) => void
  duplicatePlacedObject: (id: string) => PlacedObject | null
  duplicatePlacedObjects: (ids: string[]) => PlacedObject[]
  pastePlacedObjects: (items: PlacedObject[]) => PlacedObject[]
  toggleLockObject: (id: string) => void
  setObjectsLocked: (ids: string[], locked: boolean) => void
  resetObjectTransform: (id: string) => void
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  project: createBlankProject(),
  past: [],
  future: [],

  loadProject: (project) =>
    set({
      project: {
        ...project,
        substrateLayers: project.substrateLayers.map((l) => ({ ...l })),
        terrainSculpt: (project.terrainSculpt ?? []).map((s) => ({ ...s })),
        environment: { ...DEFAULT_ENVIRONMENT, ...project.environment },
        placedObjects: project.placedObjects.map((o) => ({
          ...o,
          position: [...o.position] as [number, number, number],
          rotation: [...o.rotation] as [number, number, number],
          scale: [...o.scale] as [number, number, number],
        })),
      },
      past: [],
      future: [],
    }),

  createNewProject: (name = 'Untitled Terrarium', containerId = 'geometric') => {
    const fresh = createBlankProject(name, containerId)
    set({ project: fresh, past: [], future: [] })
    return fresh
  },

  undo: () =>
    set((s) => {
      if (s.past.length === 0) return s
      const previous = s.past[s.past.length - 1]
      const currentSnap = captureSnapshot(s.project)
      return {
        project: {
          ...s.project,
          ...previous,
          updatedAt: new Date().toISOString(),
        },
        past: s.past.slice(0, -1),
        future: [currentSnap, ...s.future].slice(0, MAX_HISTORY),
      }
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s
      const next = s.future[0]
      const currentSnap = captureSnapshot(s.project)
      return {
        project: {
          ...s.project,
          ...next,
          updatedAt: new Date().toISOString(),
        },
        past: pushPast(s.past, currentSnap),
        future: s.future.slice(1),
      }
    }),

  setProjectName: (name) =>
    set((s) => ({
      project: {
        ...s.project,
        name: name.trim() || 'Untitled Terrarium',
        updatedAt: new Date().toISOString(),
      },
    })),

  setContainer: (containerId) =>
    set((s) => {
      if (s.project.containerId === containerId) return s
      const clampedObjects = s.project.placedObjects.map((obj) => {
        const asset = CATALOG_BY_ID[obj.assetId]
        const avgScale = (obj.scale[0] + obj.scale[2]) * 0.5
        const clamped = clampPositionToVessel(
          obj.position,
          containerId,
          asset?.footprintRadius ?? 0.18,
          avgScale
        )
        const terrainY = getTerrainSurfaceY(
          clamped[0],
          clamped[2],
          containerId,
          s.project.substrateLayers,
          s.project.terrainSculpt
        )
        return {
          ...obj,
          position: [clamped[0], terrainY, clamped[2]] as [number, number, number],
        }
      })
      return withHistory(s, (p) => ({
        ...p,
        containerId,
        placedObjects: clampedObjects,
      }))
    }),

  toggleLid: () =>
    set((s) => withHistory(s, (p) => ({ ...p, lidClosed: !p.lidClosed }))),

  toggleSubstrateLayer: (layerId) =>
    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        substrateLayers: p.substrateLayers.map((layer) =>
          layer.id === layerId ? { ...layer, enabled: !layer.enabled } : layer
        ),
      }))
    ),

  setSubstrateThickness: (layerId, thickness) =>
    set((s) => ({
      project: {
        ...s.project,
        substrateLayers: s.project.substrateLayers.map((layer) => {
          if (layer.id !== layerId) return layer
          const meta = SUBSTRATE_META[layer.type]
          const clamped = Math.min(meta.maxThickness, Math.max(meta.minThickness, thickness))
          return { ...layer, thickness: clamped }
        }),
        updatedAt: new Date().toISOString(),
      },
    })),

  enableSubstrateType: (type) =>
    set((s) => {
      const existing = s.project.substrateLayers.find((l) => l.type === type)
      if (existing) {
        return withHistory(s, (p) => ({
          ...p,
          substrateLayers: p.substrateLayers.map((l) =>
            l.id === existing.id ? { ...l, enabled: !l.enabled } : l
          ),
        }))
      }
      const meta = SUBSTRATE_META[type]
      const newLayer: SubstrateLayer = {
        id: `layer-${type}`,
        type,
        thickness: meta.defaultThickness,
        enabled: true,
      }
      return withHistory(s, (p) => ({
        ...p,
        substrateLayers: [...p.substrateLayers, newLayer],
      }))
    }),

  resetSubstrateDefaults: () =>
    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        substrateLayers: DEFAULT_SUBSTRATE_LAYERS.map((l) => ({ ...l })),
      }))
    ),

  updateEnvironment: (patch) =>
    set((s) => ({
      project: {
        ...s.project,
        environment: { ...s.project.environment, ...patch },
        updatedAt: new Date().toISOString(),
      },
    })),

  addSculptStamp: (stamp, recordHistory = true) =>
    set((s) => {
      const nextStamps = [...(s.project.terrainSculpt ?? []), stamp]
      return withHistory(
        s,
        (p) => ({
          ...p,
          terrainSculpt: nextStamps,
          placedObjects: p.placedObjects.map((obj) => {
            const y = getTerrainSurfaceY(
              obj.position[0],
              obj.position[2],
              p.containerId,
              p.substrateLayers,
              nextStamps
            )
            return {
              ...obj,
              position: [obj.position[0], y, obj.position[2]] as [number, number, number],
            }
          }),
        }),
        recordHistory
      )
    }),

  clearTerrainSculpt: () =>
    set((s) =>
      withHistory(s, (p) => {
        if ((p.terrainSculpt ?? []).length === 0) return false
        return {
          ...p,
          terrainSculpt: [],
          placedObjects: p.placedObjects.map((obj) => {
            const y = getTerrainSurfaceY(
              obj.position[0],
              obj.position[2],
              p.containerId,
              p.substrateLayers,
              []
            )
            return {
              ...obj,
              position: [obj.position[0], y, obj.position[2]] as [number, number, number],
            }
          }),
        }
      })
    ),

  addPlacedObject: (assetId, position, rotationY) => {
    const asset = CATALOG_BY_ID[assetId]
    if (!asset || !asset.modelType) return null
    const { project } = get()
    const defaultScale = asset.defaultScale ?? 1
    const clampedPos = clampPositionToVessel(
      position,
      project.containerId,
      asset.footprintRadius ?? 0.18,
      defaultScale
    )
    const obj: PlacedObject = {
      id: createObjectId(),
      assetId,
      position: clampedPos,
      rotation: [0, rotationY ?? Math.random() * Math.PI * 2, 0],
      scale: [defaultScale, defaultScale, defaultScale],
      locked: false,
    }
    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        placedObjects: [...p.placedObjects, obj],
      }))
    )
    return obj
  },

  updatePlacedObject: (id, patch, recordHistory = true) =>
    set((s) =>
      withHistory(
        s,
        (p) => ({
          ...p,
          placedObjects: p.placedObjects.map((obj) => {
            if (obj.id !== id) return obj
            const nextScale = patch.scale ?? obj.scale
            const avgScale = (nextScale[0] + nextScale[2]) * 0.5
            const asset = CATALOG_BY_ID[obj.assetId]
            const nextPos = patch.position
              ? clampPositionToVessel(
                  patch.position,
                  p.containerId,
                  asset?.footprintRadius ?? 0.18,
                  avgScale
                )
              : obj.position
            return {
              ...obj,
              ...patch,
              position: nextPos,
              scale: [
                Math.min(2.5, Math.max(0.25, nextScale[0])),
                Math.min(2.5, Math.max(0.25, nextScale[1])),
                Math.min(2.5, Math.max(0.25, nextScale[2])),
              ],
            }
          }),
        }),
        recordHistory
      )
    ),

  removePlacedObject: (id) => get().removePlacedObjects([id]),

  removePlacedObjects: (ids) => {
    if (ids.length === 0) return
    const idSet = new Set(ids)
    set((s) =>
      withHistory(s, (p) => {
        const remaining = p.placedObjects.filter((obj) => !(idSet.has(obj.id) && !obj.locked))
        if (remaining.length === p.placedObjects.length) return false
        return { ...p, placedObjects: remaining }
      })
    )
  },

  duplicatePlacedObject: (id) => {
    const clones = get().duplicatePlacedObjects([id])
    return clones[0] ?? null
  },

  duplicatePlacedObjects: (ids) => {
    const { project } = get()
    const sources = project.placedObjects.filter((o) => ids.includes(o.id))
    if (sources.length === 0) return []
    return get().pastePlacedObjects(sources)
  },

  pastePlacedObjects: (items) => {
    if (items.length === 0) return []
    const { project } = get()
    const clones: PlacedObject[] = items.map((source) => {
      const asset = CATALOG_BY_ID[source.assetId]
      const offsetPos: [number, number, number] = [
        source.position[0] + 0.16,
        source.position[1],
        source.position[2] + 0.12,
      ]
      const avgScale = (source.scale[0] + source.scale[2]) * 0.5
      const clamped = clampPositionToVessel(
        offsetPos,
        project.containerId,
        asset?.footprintRadius ?? 0.18,
        avgScale
      )
      const terrainY = getTerrainSurfaceY(
        clamped[0],
        clamped[2],
        project.containerId,
        project.substrateLayers,
        project.terrainSculpt
      )
      return {
        ...source,
        id: createObjectId(),
        position: [clamped[0], terrainY, clamped[2]],
        rotation: [source.rotation[0], source.rotation[1] + 0.45, source.rotation[2]],
        scale: [...source.scale] as [number, number, number],
        locked: false,
      }
    })

    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        placedObjects: [...p.placedObjects, ...clones],
      }))
    )
    return clones
  },

  toggleLockObject: (id) =>
    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        placedObjects: p.placedObjects.map((obj) =>
          obj.id === id ? { ...obj, locked: !obj.locked } : obj
        ),
      }))
    ),

  setObjectsLocked: (ids, locked) => {
    const idSet = new Set(ids)
    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        placedObjects: p.placedObjects.map((obj) =>
          idSet.has(obj.id) ? { ...obj, locked } : obj
        ),
      }))
    )
  },

  resetObjectTransform: (id) =>
    set((s) =>
      withHistory(s, (p) => ({
        ...p,
        placedObjects: p.placedObjects.map((obj) => {
          if (obj.id !== id) return obj
          const asset = CATALOG_BY_ID[obj.assetId]
          const defScale = asset?.defaultScale ?? 1
          const terrainY = getTerrainSurfaceY(
            obj.position[0],
            obj.position[2],
            p.containerId,
            p.substrateLayers,
            p.terrainSculpt
          )
          return {
            ...obj,
            position: [obj.position[0], terrainY, obj.position[2]],
            rotation: [0, 0, 0],
            scale: [defScale, defScale, defScale],
          }
        }),
      }))
    ),
}))
