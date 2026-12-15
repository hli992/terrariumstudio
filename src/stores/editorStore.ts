import { create } from 'zustand'
import type { AssetCategory, PlacedObject, ToolMode } from '../types/terrarium'

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'synced' | 'error'
export type SculptMode = 'raise' | 'lower'

interface EditorState {
  activeTool: ToolMode
  activeCategory: AssetCategory
  searchQuery: string
  leftPanelOpen: boolean
  rightPanelOpen: boolean
  showGrid: boolean
  snapToGrid: boolean
  settingsOpen: boolean
  projectsModalOpen: boolean
  saveStatus: SaveStatus
  cameraResetTrigger: number

  placementAssetId: string | null
  placementRotationY: number
  selectedObjectIds: string[]
  clipboard: PlacedObject[]
  isTransforming: boolean

  sculptMode: SculptMode
  sculptRadius: number
  sculptStrength: number

  setActiveTool: (tool: ToolMode) => void
  setActiveCategory: (category: AssetCategory) => void
  setSearchQuery: (query: string) => void
  toggleLeftPanel: () => void
  toggleRightPanel: () => void
  toggleGrid: () => void
  toggleSnap: () => void
  setSettingsOpen: (open: boolean) => void
  setProjectsModalOpen: (open: boolean) => void
  setSaveStatus: (status: SaveStatus) => void
  requestCameraReset: () => void

  startPlacement: (assetId: string) => void
  cancelPlacement: () => void
  rotatePlacementPreview: (deltaRad: number) => void
  selectObject: (id: string | null) => void
  toggleSelectObject: (id: string) => void
  selectObjects: (ids: string[]) => void
  setClipboard: (objects: PlacedObject[]) => void
  setIsTransforming: (transforming: boolean) => void

  setSculptMode: (mode: SculptMode) => void
  setSculptRadius: (radius: number) => void
  setSculptStrength: (strength: number) => void
}

export const useEditorStore = create<EditorState>((set) => ({
  activeTool: 'select',
  activeCategory: 'containers',
  searchQuery: '',
  leftPanelOpen: true,
  rightPanelOpen: true,
  showGrid: false,
  snapToGrid: true,
  settingsOpen: false,
  projectsModalOpen: false,
  saveStatus: 'idle',
  cameraResetTrigger: 0,

  placementAssetId: null,
  placementRotationY: 0,
  selectedObjectIds: [],
  clipboard: [],
  isTransforming: false,

  sculptMode: 'raise',
  sculptRadius: 0.22,
  sculptStrength: 0.045,

  setActiveTool: (activeTool) =>
    set((s) => ({
      activeTool,
      placementAssetId:
        activeTool === 'select' || activeTool === 'sculpt' ? null : s.placementAssetId,
    })),
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  toggleLeftPanel: () => set((s) => ({ leftPanelOpen: !s.leftPanelOpen })),
  toggleRightPanel: () => set((s) => ({ rightPanelOpen: !s.rightPanelOpen })),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleSnap: () => set((s) => ({ snapToGrid: !s.snapToGrid })),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
  setProjectsModalOpen: (projectsModalOpen) => set({ projectsModalOpen }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),
  requestCameraReset: () => set((s) => ({ cameraResetTrigger: s.cameraResetTrigger + 1 })),

  startPlacement: (assetId) =>
    set({
      placementAssetId: assetId,
      placementRotationY: 0,
      selectedObjectIds: [],
      activeTool: 'select',
    }),
  cancelPlacement: () => set({ placementAssetId: null }),
  rotatePlacementPreview: (deltaRad) =>
    set((s) => ({ placementRotationY: s.placementRotationY + deltaRad })),

  selectObject: (id) =>
    set({
      selectedObjectIds: id ? [id] : [],
      placementAssetId: null,
    }),

  toggleSelectObject: (id) =>
    set((s) => {
      const exists = s.selectedObjectIds.includes(id)
      const next = exists
        ? s.selectedObjectIds.filter((item) => item !== id)
        : [...s.selectedObjectIds, id]
      return {
        selectedObjectIds: next,
        placementAssetId: null,
      }
    }),

  selectObjects: (ids) =>
    set({
      selectedObjectIds: ids,
      placementAssetId: null,
    }),

  setClipboard: (clipboard) => set({ clipboard }),
  setIsTransforming: (isTransforming) => set({ isTransforming }),

  setSculptMode: (sculptMode) => set({ sculptMode }),
  setSculptRadius: (sculptRadius) => set({ sculptRadius }),
  setSculptStrength: (sculptStrength) => set({ sculptStrength }),
}))
