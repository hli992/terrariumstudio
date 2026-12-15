export type ContainerId = 'open-bowl' | 'cylinder-jar' | 'closed-jar' | 'geometric'

export type SubstrateType = 'gravel' | 'charcoal' | 'soil' | 'sand'

export type LightingPreset = 'studio' | 'morning' | 'golden' | 'overcast'

export type StudioBackdrop = 'charcoal' | 'linen' | 'slate'

export type ToolMode = 'select' | 'move' | 'rotate' | 'scale' | 'sculpt'

export type AssetCategory =
  | 'containers'
  | 'substrate'
  | 'soil'
  | 'moss'
  | 'plants'
  | 'rocks'
  | 'wood'
  | 'decorations'
  | 'animals'

export type AssetRarity = 'common' | 'uncommon' | 'rare'

export type PlaceableModelType =
  | 'small-fern'
  | 'large-fern'
  | 'fittonia'
  | 'pilea'
  | 'ivy'
  | 'succulent'
  | 'cushion-moss'
  | 'sheet-moss'
  | 'river-stones'
  | 'slate-rocks'
  | 'driftwood'
  | 'small-branches'
  | 'stepping-stones'
  | 'woodland-mushrooms'
  | 'snail'
  | 'dart-frog'
  | 'isopod'
  | 'stag-beetle'

export interface AssetUnlockRequirement {
  level?: number
  achievementId?: string
}

export interface CatalogAsset {
  id: string
  name: string
  subtitle: string
  category: AssetCategory
  available: boolean
  rarity: AssetRarity
  unlock?: AssetUnlockRequirement
  containerId?: ContainerId
  substrateType?: SubstrateType
  modelType?: PlaceableModelType
  /** Approximate horizontal radius in scene units at scale 1, used for vessel bounds clamping */
  footprintRadius?: number
  defaultScale?: number
  swatchColor?: string
  metadata: Record<string, string>
}

export interface SubstrateLayer {
  id: string
  type: SubstrateType
  thickness: number
  enabled: boolean
}

export interface EnvironmentSettings {
  lightingPreset: LightingPreset
  backdrop: StudioBackdrop
  sunAzimuth: number
  exposure: number
  showShadows: boolean
  glassClarity: number
  /** 0–1 humidity condensation strength on glass interiors */
  condensation: number
  /** Soft plant sway intensity (0 disables) */
  windSway: number
}

export interface TerrainSculptStamp {
  x: number
  z: number
  radius: number
  /** Positive raises the soil mound; negative digs a depression */
  strength: number
}

export interface PlacedObject {
  id: string
  assetId: string
  position: [number, number, number]
  rotation: [number, number, number]
  scale: [number, number, number]
  locked?: boolean
  customProperties?: Record<string, string | number | boolean>
}

/** Cloud-ready serializable project document. */
export interface TerrariumProject {
  id: string
  schemaVersion: 1
  name: string
  containerId: ContainerId
  lidClosed: boolean
  substrateLayers: SubstrateLayer[]
  terrainSculpt: TerrainSculptStamp[]
  environment: EnvironmentSettings
  placedObjects: PlacedObject[]
  updatedAt: string
}

export interface ContainerSpec {
  id: ContainerId
  name: string
  subtitle: string
  dimensionsLabel: string
  volumeLabel: string
  baseY: number
  height: number
  maxRadius: number
  wallThickness: number
  /** 'round' for lathe glass vessels, or integer polygon side count for faceted vessels */
  sides: 'round' | number
  hasLid: boolean
  defaultCamera: [number, number, number]
  defaultTarget: [number, number, number]
  /** Returns the usable interior radius at world height y (in scene units). */
  getInteriorRadiusAtY: (y: number) => number
}

export interface SubstrateMeta {
  type: SubstrateType
  name: string
  description: string
  swatchColor: string
  defaultThickness: number
  minThickness: number
  maxThickness: number
  roughness: number
  bumpScale: number
  undulation: number
}
