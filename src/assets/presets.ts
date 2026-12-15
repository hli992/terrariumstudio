import type {
  ContainerId,
  EnvironmentSettings,
  PlacedObject,
  SubstrateLayer,
  TerrariumProject,
} from '@/types/terrarium'
import { DEFAULT_SUBSTRATE_LAYERS } from '@/assets/substrate'

const DEFAULT_ENV: EnvironmentSettings = {
  lightingPreset: 'studio',
  backdrop: 'charcoal',
  sunAzimuth: 38,
  exposure: 1.05,
  showShadows: true,
  glassClarity: 0.94,
  condensation: 0.35,
  windSway: 0.65,
}

function createPresetProjectId(): string {
  return `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export interface StarterPreset {
  id: string
  name: string
  subtitle: string
  containerId: ContainerId
  lidClosed: boolean
  substrateLayers: SubstrateLayer[]
  environment: Partial<EnvironmentSettings>
  placedObjects: Array<Omit<PlacedObject, 'id'>>
}

function obj(
  assetId: string,
  x: number,
  y: number,
  z: number,
  rotY = 0,
  scale = 1
): Omit<PlacedObject, 'id'> {
  return {
    assetId,
    position: [x, y, z],
    rotation: [0, rotY, 0],
    scale: [scale, scale, scale],
    locked: false,
  }
}

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: 'preset-mossy-bowl',
    name: 'Mossy Open Bowl',
    subtitle: 'Soft ferns and cushion moss in a hand-blown bowl',
    containerId: 'open-bowl',
    lidClosed: true,
    substrateLayers: DEFAULT_SUBSTRATE_LAYERS.map((l) => ({ ...l })),
    environment: {
      lightingPreset: 'morning',
      condensation: 0.25,
      windSway: 0.7,
      sunAzimuth: 42,
    },
    placedObjects: [
      obj('moss-cushion', -0.28, 0.58, 0.12, 0.4, 1.05),
      obj('moss-sheet', 0.22, 0.56, -0.18, 1.2, 0.95),
      obj('plant-small-fern', 0.08, 0.58, 0.22, 0.8, 0.95),
      obj('plant-fittonia', -0.18, 0.57, -0.2, 2.1, 0.9),
      obj('rock-river-stones', 0.35, 0.55, 0.18, 0.3, 0.85),
      obj('decor-mushrooms', -0.05, 0.57, -0.35, 1.4, 0.9),
    ],
  },
  {
    id: 'preset-apothecary',
    name: 'Apothecary Fern Jar',
    subtitle: 'Tall woodland ferns under a corked humid seal',
    containerId: 'closed-jar',
    lidClosed: true,
    substrateLayers: DEFAULT_SUBSTRATE_LAYERS.map((l) =>
      l.type === 'sand' ? { ...l, enabled: true, thickness: 0.07 } : { ...l }
    ),
    environment: {
      lightingPreset: 'studio',
      condensation: 0.55,
      windSway: 0.55,
      glassClarity: 0.92,
      sunAzimuth: 28,
    },
    placedObjects: [
      obj('plant-large-fern', -0.05, 0.62, 0.05, 0.5, 0.85),
      obj('plant-small-fern', 0.22, 0.6, -0.18, 1.8, 0.8),
      obj('moss-cushion', 0.18, 0.58, 0.22, 0.2, 0.85),
      obj('wood-small-branches', -0.22, 0.58, 0.15, 2.4, 0.9),
      obj('rock-slate', -0.25, 0.57, -0.18, 0.9, 0.75),
    ],
  },
  {
    id: 'preset-desert-cylinder',
    name: 'Desert Cylinder',
    subtitle: 'Succulents, sand accents, and warm golden light',
    containerId: 'cylinder-jar',
    lidClosed: false,
    substrateLayers: [
      { id: 'layer-gravel', type: 'gravel', thickness: 0.14, enabled: true },
      { id: 'layer-charcoal', type: 'charcoal', thickness: 0.05, enabled: true },
      { id: 'layer-sand', type: 'sand', thickness: 0.14, enabled: true },
      { id: 'layer-soil', type: 'soil', thickness: 0.16, enabled: true },
    ],
    environment: {
      lightingPreset: 'golden',
      condensation: 0.08,
      windSway: 0.25,
      backdrop: 'linen',
      sunAzimuth: 55,
      exposure: 1.12,
    },
    placedObjects: [
      obj('plant-succulent', 0.05, 0.55, 0.05, 0.2, 1.1),
      obj('plant-succulent', -0.22, 0.53, 0.18, 1.6, 0.75),
      obj('rock-river-stones', 0.25, 0.52, -0.15, 0.8, 0.95),
      obj('decor-stepping-stones', -0.05, 0.51, -0.28, 0.4, 0.85),
      obj('wood-driftwood', 0.15, 0.53, 0.25, 2.2, 0.7),
    ],
  },
  {
    id: 'preset-wardian-garden',
    name: 'Wardian Woodland',
    subtitle: 'Faceted glass with ivy, slate, and driftwood',
    containerId: 'geometric',
    lidClosed: false,
    substrateLayers: DEFAULT_SUBSTRATE_LAYERS.map((l) => ({ ...l })),
    environment: {
      lightingPreset: 'overcast',
      condensation: 0.4,
      windSway: 0.85,
      backdrop: 'slate',
      sunAzimuth: 18,
    },
    placedObjects: [
      obj('wood-driftwood', -0.1, 0.55, 0.05, 0.7, 0.95),
      obj('plant-ivy', 0.15, 0.56, -0.12, 1.3, 1),
      obj('plant-pilea', -0.25, 0.55, -0.15, 0.4, 0.9),
      obj('moss-sheet', 0.2, 0.53, 0.2, 0.9, 1),
      obj('rock-slate', 0.05, 0.54, 0.28, 1.1, 0.85),
      obj('decor-mushrooms', -0.18, 0.55, 0.22, 2.5, 0.95),
      obj('animal-snail', 0.28, 0.54, -0.05, 2.1, 0.85),
      obj('animal-isopod', -0.05, 0.53, -0.22, 0.5, 1.1),
    ],
  },
]

export function buildProjectFromPreset(preset: StarterPreset): TerrariumProject {
  const now = new Date().toISOString()
  return {
    id: createPresetProjectId(),
    schemaVersion: 1,
    name: preset.name,
    containerId: preset.containerId,
    lidClosed: preset.lidClosed,
    substrateLayers: preset.substrateLayers.map((l) => ({ ...l })),
    terrainSculpt: [],
    environment: {
      ...DEFAULT_ENV,
      ...preset.environment,
    },
    placedObjects: preset.placedObjects.map((o, i) => ({
      ...o,
      id: `preset-${preset.id}-${i}`,
      position: [...o.position] as [number, number, number],
      rotation: [...o.rotation] as [number, number, number],
      scale: [...o.scale] as [number, number, number],
    })),
    updatedAt: now,
  }
}
