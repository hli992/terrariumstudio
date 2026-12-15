'use client'

import { Check, ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react'
import { ASSET_CATALOG, ASSET_CATEGORIES } from '@/assets/catalog'
import { AssetThumbnail } from './AssetThumbnails'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'
import type { CatalogAsset } from '@/types/terrarium'

export function LeftAssetPanel() {
  const leftPanelOpen = useEditorStore((s) => s.leftPanelOpen)
  const toggleLeftPanel = useEditorStore((s) => s.toggleLeftPanel)
  const activeCategory = useEditorStore((s) => s.activeCategory)
  const setActiveCategory = useEditorStore((s) => s.setActiveCategory)
  const searchQuery = useEditorStore((s) => s.searchQuery)
  const setSearchQuery = useEditorStore((s) => s.setSearchQuery)
  const placementAssetId = useEditorStore((s) => s.placementAssetId)
  const startPlacement = useEditorStore((s) => s.startPlacement)
  const cancelPlacement = useEditorStore((s) => s.cancelPlacement)

  const containerId = useProjectStore((s) => s.project.containerId)
  const substrateLayers = useProjectStore((s) => s.project.substrateLayers)
  const setContainer = useProjectStore((s) => s.setContainer)
  const enableSubstrateType = useProjectStore((s) => s.enableSubstrateType)

  if (!leftPanelOpen) {
    return (
      <div className="pointer-events-none absolute top-16 left-3 z-20">
        <button
          type="button"
          onClick={toggleLeftPanel}
          title="Open Asset Library"
          className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#161816]/90 px-2.5 text-xs font-medium text-[#cdd4cc] shadow-lg backdrop-blur-md transition-colors hover:bg-[#1e221e] hover:text-[#eceee9]"
        >
          <span>Library</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredAssets = ASSET_CATALOG.filter((asset) => {
    if (normalizedQuery) {
      return (
        asset.name.toLowerCase().includes(normalizedQuery) ||
        asset.subtitle.toLowerCase().includes(normalizedQuery) ||
        asset.category.toLowerCase().includes(normalizedQuery)
      )
    }
    return asset.category === activeCategory
  })

  const handleAssetClick = (asset: CatalogAsset) => {
    if (asset.containerId) {
      setContainer(asset.containerId)
      return
    }
    if (asset.substrateType) {
      enableSubstrateType(asset.substrateType)
      return
    }
    if (asset.modelType) {
      if (placementAssetId === asset.id) {
        cancelPlacement()
      } else {
        startPlacement(asset.id)
      }
    }
  }

  return (
    <aside className="z-20 flex h-full w-72 shrink-0 flex-col border-r border-white/[0.07] bg-[#161816]/95 backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <span className="text-xs font-medium tracking-wide text-[#dce2da]">
          Asset Library
        </span>
        <button
          type="button"
          onClick={toggleLeftPanel}
          aria-label="Collapse Asset Library"
          className="rounded-md p-1 text-[#8d968c] transition-colors hover:bg-white/[0.06] hover:text-[#eceee9]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 pt-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#778076]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search plants, rocks, vessels…"
            className="h-8 w-full rounded-lg border border-white/[0.08] bg-[#1c1f1c] pr-3 pl-8 text-xs text-[#eceee9] placeholder:text-[#6f786e] focus:border-[#8ab08d]/50 focus:outline-none"
          />
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap gap-1 border-b border-white/[0.06] px-3 pb-3">
        {ASSET_CATEGORIES.map((cat) => {
          const isActive = !normalizedQuery && activeCategory === cat.id
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSearchQuery('')
                setActiveCategory(cat.id)
              }}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-[#6b8e6e]/25 text-[#e6eee6] ring-1 ring-[#8ab08d]/35'
                  : 'text-[#a3aba2] hover:bg-white/[0.05] hover:text-[#e1e5e0]'
              }`}
            >
              {cat.label}
            </button>
          )
        })}
      </div>

      {/* Asset items */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredAssets.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#7c857b]">
            No matching assets found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2">
            {filteredAssets.map((asset) => {
              const isSelectedContainer =
                asset.containerId !== undefined && asset.containerId === containerId
              const isEnabledSubstrate =
                asset.substrateType !== undefined &&
                substrateLayers.some(
                  (l) => l.type === asset.substrateType && l.enabled
                )
              const isPlacing = placementAssetId === asset.id
              const active = isSelectedContainer || isEnabledSubstrate || isPlacing

              return (
                <button
                  key={asset.id}
                  type="button"
                  draggable={Boolean(asset.modelType)}
                  onDragStart={(e) => {
                    if (!asset.modelType) return
                    e.dataTransfer.setData('application/x-terrarium-asset', asset.id)
                    e.dataTransfer.effectAllowed = 'copy'
                  }}
                  onClick={() => handleAssetClick(asset)}
                  className={`group flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all ${
                    active
                      ? 'border-[#8ab08d]/50 bg-[#6b8e6e]/18'
                      : 'border-white/[0.06] bg-[#1b1e1b] hover:border-white/[0.14] hover:bg-[#202420]'
                  }`}
                >
                  {/* Thumbnail */}
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-[#141614] text-[#b8c2b7]">
                    <AssetThumbnail asset={asset} />
                  </div>

                  {/* Metadata */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium text-[#e6eae5]">
                        {asset.name}
                      </span>
                      {active ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#6b8e6e]/35 text-[#a9cca9]">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      ) : asset.modelType ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[#7c857b] opacity-0 transition-opacity group-hover:opacity-100">
                          <Plus className="h-3 w-3" />
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-[#879086]">
                      {asset.subtitle}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] text-[#6d766c]">
                      {Object.values(asset.metadata).map((val) => (
                        <span key={val}>{val}</span>
                      ))}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Subtle hint footer */}
      <div className="border-t border-white/[0.06] px-4 py-2.5 text-[10px] text-[#757e74]">
        Click or drag plants &amp; hardscape onto the soil to place.
      </div>
    </aside>
  )
}
