'use client'

import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Lock,
  Maximize2,
  Move,
  RotateCcw,
  RotateCw,
  Sun,
  Trash2,
  Unlock,
  X,
} from 'lucide-react'
import { CATALOG_BY_ID } from '@/assets/catalog'
import { CONTAINER_LIST, CONTAINERS } from '@/assets/containers'
import { SUBSTRATE_META } from '@/assets/substrate'
import { Slider } from '@/components/ui/Slider'
import {
  BACKDROP_PALETTE,
  LIGHTING_PRESETS,
} from '@/game/scene/lighting/StudioLighting'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'
import type { LightingPreset, PlacedObject, StudioBackdrop } from '@/types/terrarium'

const RAD_TO_DEG = 180 / Math.PI
const DEG_TO_RAD = Math.PI / 180

function NumericField({
  label,
  value,
  step = 0.02,
  disabled,
  onChange,
}: {
  label: string
  value: number
  step?: number
  disabled?: boolean
  onChange: (next: number) => void
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-medium text-[#7f887e]">{label}</span>
      <input
        type="number"
        step={step}
        disabled={disabled}
        value={Number.isFinite(value) ? Number(value.toFixed(2)) : 0}
        onChange={(e) => {
          const parsed = parseFloat(e.target.value)
          if (!Number.isNaN(parsed)) onChange(parsed)
        }}
        className="h-7 w-full rounded-md border border-white/[0.08] bg-[#141614] px-2 font-mono text-[11px] text-[#e6eae5] tabular-nums outline-none focus:border-[#8ab08d]/50 disabled:opacity-45"
      />
    </label>
  )
}

function SelectedObjectInspector({ obj }: { obj: PlacedObject }) {
  const activeTool = useEditorStore((s) => s.activeTool)
  const setActiveTool = useEditorStore((s) => s.setActiveTool)
  const selectObject = useEditorStore((s) => s.selectObject)

  const updatePlacedObject = useProjectStore((s) => s.updatePlacedObject)
  const removePlacedObject = useProjectStore((s) => s.removePlacedObject)
  const duplicatePlacedObject = useProjectStore((s) => s.duplicatePlacedObject)
  const toggleLockObject = useProjectStore((s) => s.toggleLockObject)
  const resetObjectTransform = useProjectStore((s) => s.resetObjectTransform)

  const asset = CATALOG_BY_ID[obj.assetId]
  const locked = Boolean(obj.locked)
  const uniformScale = (obj.scale[0] + obj.scale[1] + obj.scale[2]) / 3

  const setPosAxis = (axis: 0 | 1 | 2, val: number) => {
    const next: [number, number, number] = [...obj.position]
    next[axis] = val
    updatePlacedObject(obj.id, { position: next })
  }

  const setRotAxisDeg = (axis: 0 | 1 | 2, deg: number) => {
    const next: [number, number, number] = [...obj.rotation]
    next[axis] = deg * DEG_TO_RAD
    updatePlacedObject(obj.id, { rotation: next })
  }

  const setScaleAxis = (axis: 0 | 1 | 2, val: number) => {
    const next: [number, number, number] = [...obj.scale]
    next[axis] = val
    updatePlacedObject(obj.id, { scale: next })
  }

  return (
    <div className="flex-1 space-y-5 overflow-y-auto p-4">
      {/* Selected header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-medium tracking-wider text-[#8ab08d] uppercase">
            {asset?.category ?? 'Object'}
          </span>
          <h3 className="text-sm font-medium text-[#eceee9]">
            {asset?.name ?? 'Placed Object'}
          </h3>
          {asset?.subtitle && (
            <p className="mt-0.5 text-[11px] text-[#848d83]">{asset.subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => selectObject(null)}
          title="Deselect object"
          className="rounded-md p-1 text-[#8d968c] transition-colors hover:bg-white/[0.06] hover:text-[#eceee9]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Gizmo mode selector */}
      <div className="grid grid-cols-3 gap-1.5">
        {(
          [
            { id: 'move', label: 'Move', icon: Move },
            { id: 'rotate', label: 'Rotate', icon: RotateCw },
            { id: 'scale', label: 'Scale', icon: Maximize2 },
          ] as const
        ).map(({ id, label, icon: Icon }) => {
          const active = activeTool === id
          return (
            <button
              key={id}
              type="button"
              disabled={locked}
              onClick={() => setActiveTool(id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs transition-colors disabled:opacity-40 ${
                active
                  ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/20 text-[#e9efe9]'
                  : 'border-white/[0.06] bg-[#1b1e1b] text-[#a5aea4] hover:border-white/[0.14] hover:text-[#eceee9]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          )
        })}
      </div>

      <div className="h-px bg-white/[0.06]" />

      {/* Position */}
      <section className="space-y-2">
        <h4 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
          Position
        </h4>
        <div className="grid grid-cols-3 gap-2">
          <NumericField
            label="X"
            value={obj.position[0]}
            disabled={locked}
            onChange={(v) => setPosAxis(0, v)}
          />
          <NumericField
            label="Y"
            value={obj.position[1]}
            disabled={locked}
            onChange={(v) => setPosAxis(1, v)}
          />
          <NumericField
            label="Z"
            value={obj.position[2]}
            disabled={locked}
            onChange={(v) => setPosAxis(2, v)}
          />
        </div>
      </section>

      {/* Rotation */}
      <section className="space-y-2.5">
        <h4 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
          Rotation (deg)
        </h4>
        <Slider
          label="Yaw (Y)"
          value={((obj.rotation[1] * RAD_TO_DEG) % 360 + 360) % 360}
          min={0}
          max={360}
          step={1}
          displayValue={`${Math.round(((obj.rotation[1] * RAD_TO_DEG) % 360 + 360) % 360)}°`}
          onChange={(deg) => {
            if (!locked) setRotAxisDeg(1, deg)
          }}
        />
        <div className="grid grid-cols-3 gap-2">
          <NumericField
            label="X"
            step={5}
            value={obj.rotation[0] * RAD_TO_DEG}
            disabled={locked}
            onChange={(v) => setRotAxisDeg(0, v)}
          />
          <NumericField
            label="Y"
            step={5}
            value={obj.rotation[1] * RAD_TO_DEG}
            disabled={locked}
            onChange={(v) => setRotAxisDeg(1, v)}
          />
          <NumericField
            label="Z"
            step={5}
            value={obj.rotation[2] * RAD_TO_DEG}
            disabled={locked}
            onChange={(v) => setRotAxisDeg(2, v)}
          />
        </div>
      </section>

      {/* Scale */}
      <section className="space-y-2.5">
        <h4 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
          Scale
        </h4>
        <Slider
          label="Uniform"
          value={uniformScale}
          min={0.35}
          max={2.0}
          step={0.05}
          displayValue={`${uniformScale.toFixed(2)}×`}
          onChange={(val) => {
            if (!locked) updatePlacedObject(obj.id, { scale: [val, val, val] })
          }}
        />
        <div className="grid grid-cols-3 gap-2">
          <NumericField
            label="X"
            step={0.05}
            value={obj.scale[0]}
            disabled={locked}
            onChange={(v) => setScaleAxis(0, v)}
          />
          <NumericField
            label="Y"
            step={0.05}
            value={obj.scale[1]}
            disabled={locked}
            onChange={(v) => setScaleAxis(1, v)}
          />
          <NumericField
            label="Z"
            step={0.05}
            value={obj.scale[2]}
            disabled={locked}
            onChange={(v) => setScaleAxis(2, v)}
          />
        </div>
      </section>

      <div className="h-px bg-white/[0.06]" />

      {/* Actions */}
      <section className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => toggleLockObject(obj.id)}
          className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
            locked
              ? 'border-[#d4a36a]/45 bg-[#d4a36a]/15 text-[#ecd0ad]'
              : 'border-white/[0.08] bg-[#1b1e1b] text-[#cdd4cc] hover:border-white/[0.15] hover:bg-[#222622]'
          }`}
        >
          {locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
          <span>{locked ? 'Unlock' : 'Lock'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const clone = duplicatePlacedObject(obj.id)
            if (clone) selectObject(clone.id)
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1b1e1b] px-3 py-2 text-xs font-medium text-[#cdd4cc] transition-colors hover:border-white/[0.15] hover:bg-[#222622]"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>Duplicate</span>
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => resetObjectTransform(obj.id)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1b1e1b] px-3 py-2 text-xs font-medium text-[#cdd4cc] transition-colors hover:border-white/[0.15] hover:bg-[#222622] disabled:opacity-40"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>

        <button
          type="button"
          disabled={locked}
          onClick={() => {
            removePlacedObject(obj.id)
            selectObject(null)
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 transition-colors hover:border-red-400/35 hover:bg-red-500/20 disabled:opacity-40"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete</span>
        </button>
      </section>
    </div>
  )
}

function MultiSelectionInspector({ objects }: { objects: PlacedObject[] }) {
  const selectObject = useEditorStore((s) => s.selectObject)
  const selectObjects = useEditorStore((s) => s.selectObjects)
  const duplicatePlacedObjects = useProjectStore((s) => s.duplicatePlacedObjects)
  const removePlacedObjects = useProjectStore((s) => s.removePlacedObjects)
  const setObjectsLocked = useProjectStore((s) => s.setObjectsLocked)

  const ids = objects.map((o) => o.id)
  const allLocked = objects.every((o) => o.locked)

  return (
    <div className="flex-1 space-y-5 overflow-y-auto p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-[10px] font-medium tracking-wider text-[#8ab08d] uppercase">
            Multi-Selection
          </span>
          <h3 className="text-sm font-medium text-[#eceee9]">
            {objects.length} items selected
          </h3>
          <p className="mt-0.5 text-[11px] text-[#848d83]">
            Shift+Click to adjust selection.
          </p>
        </div>
        <button
          type="button"
          onClick={() => selectObject(null)}
          title="Clear selection"
          className="rounded-md p-1 text-[#8d968c] hover:bg-white/[0.06] hover:text-[#eceee9]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-1.5">
        {objects.map((o) => {
          const asset = CATALOG_BY_ID[o.assetId]
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => selectObject(o.id)}
              className="flex w-full items-center justify-between rounded-lg border border-white/[0.06] bg-[#1b1e1b] px-3 py-2 text-left text-xs text-[#dce2da] transition-colors hover:border-white/[0.14]"
            >
              <span className="truncate">{asset?.name ?? 'Object'}</span>
              {o.locked && <Lock className="h-3 w-3 text-[#d4a36a]" />}
            </button>
          )
        })}
      </div>

      <div className="h-px bg-white/[0.06]" />

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setObjectsLocked(ids, !allLocked)}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1b1e1b] px-3 py-2 text-xs font-medium text-[#cdd4cc] hover:border-white/[0.15] hover:bg-[#222622]"
        >
          {allLocked ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
          <span>{allLocked ? 'Unlock All' : 'Lock All'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            const clones = duplicatePlacedObjects(ids)
            if (clones.length > 0) selectObjects(clones.map((c) => c.id))
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1b1e1b] px-3 py-2 text-xs font-medium text-[#cdd4cc] hover:border-white/[0.15] hover:bg-[#222622]"
        >
          <Copy className="h-3.5 w-3.5" />
          <span>Duplicate</span>
        </button>

        <button
          type="button"
          onClick={() => {
            removePlacedObjects(ids)
            selectObject(null)
          }}
          className="col-span-2 flex items-center justify-center gap-1.5 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:border-red-400/35 hover:bg-red-500/20"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Delete Selected</span>
        </button>
      </div>
    </div>
  )
}

function SculptToolsPanel() {
  const sculptMode = useEditorStore((s) => s.sculptMode)
  const setSculptMode = useEditorStore((s) => s.setSculptMode)
  const sculptRadius = useEditorStore((s) => s.sculptRadius)
  const setSculptRadius = useEditorStore((s) => s.setSculptRadius)
  const sculptStrength = useEditorStore((s) => s.sculptStrength)
  const setSculptStrength = useEditorStore((s) => s.setSculptStrength)
  const stampCount = useProjectStore((s) => s.project.terrainSculpt?.length ?? 0)
  const clearTerrainSculpt = useProjectStore((s) => s.clearTerrainSculpt)

  return (
    <section className="space-y-3 rounded-xl border border-[#8ab08d]/30 bg-[#6b8e6e]/10 p-3">
      <div className="flex items-center justify-between">
        <h3 className="text-[11px] font-medium tracking-wider text-[#8ab08d] uppercase">
          Terrain Sculpt
        </h3>
        <span className="font-mono text-[10px] text-[#7c857b]">{stampCount} strokes</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={() => setSculptMode('raise')}
          className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
            sculptMode === 'raise'
              ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/25 font-medium text-[#e9efe9]'
              : 'border-white/[0.06] bg-[#1b1e1b] text-[#a5aea4]'
          }`}
        >
          Raise
        </button>
        <button
          type="button"
          onClick={() => setSculptMode('lower')}
          className={`rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
            sculptMode === 'lower'
              ? 'border-[#d4a36a]/45 bg-[#d4a36a]/15 font-medium text-[#ecd0ad]'
              : 'border-white/[0.06] bg-[#1b1e1b] text-[#a5aea4]'
          }`}
        >
          Lower
        </button>
      </div>
      <Slider
        label="Brush Radius"
        value={sculptRadius}
        min={0.08}
        max={0.45}
        step={0.01}
        displayValue={`${Math.round(sculptRadius * 100)} cm`}
        onChange={setSculptRadius}
      />
      <Slider
        label="Brush Strength"
        value={sculptStrength}
        min={0.01}
        max={0.1}
        step={0.005}
        displayValue={sculptStrength.toFixed(3)}
        onChange={setSculptStrength}
      />
      <button
        type="button"
        disabled={stampCount === 0}
        onClick={clearTerrainSculpt}
        className="w-full rounded-lg border border-white/[0.08] bg-[#1b1e1b] px-3 py-1.5 text-xs text-[#cdd4cc] transition-colors hover:border-white/[0.15] disabled:opacity-40"
      >
        Flatten sculpted terrain
      </button>
    </section>
  )
}

export function RightPropertiesPanel() {
  const rightPanelOpen = useEditorStore((s) => s.rightPanelOpen)
  const toggleRightPanel = useEditorStore((s) => s.toggleRightPanel)
  const selectedObjectIds = useEditorStore((s) => s.selectedObjectIds)
  const selectObject = useEditorStore((s) => s.selectObject)
  const activeTool = useEditorStore((s) => s.activeTool)

  const project = useProjectStore((s) => s.project)
  const setContainer = useProjectStore((s) => s.setContainer)
  const toggleLid = useProjectStore((s) => s.toggleLid)
  const toggleSubstrateLayer = useProjectStore((s) => s.toggleSubstrateLayer)
  const setSubstrateThickness = useProjectStore((s) => s.setSubstrateThickness)
  const resetSubstrateDefaults = useProjectStore((s) => s.resetSubstrateDefaults)
  const updateEnvironment = useProjectStore((s) => s.updateEnvironment)

  const selectedObjects = project.placedObjects.filter((o) =>
    selectedObjectIds.includes(o.id)
  )
  const singleSelected = selectedObjects.length === 1 ? selectedObjects[0] : null
  const activeSpec = CONTAINERS[project.containerId]

  if (!rightPanelOpen) {
    return (
      <div className="pointer-events-none absolute top-16 right-3 z-20">
        <button
          type="button"
          onClick={toggleRightPanel}
          title="Open Inspector"
          className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#161816]/90 px-2.5 text-xs font-medium text-[#cdd4cc] shadow-lg backdrop-blur-md transition-colors hover:bg-[#1e221e] hover:text-[#eceee9]"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Inspector</span>
        </button>
      </div>
    )
  }

  return (
    <aside className="z-20 flex h-full w-76 shrink-0 flex-col border-l border-white/[0.07] bg-[#161816]/95 backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium tracking-wide text-[#dce2da]">
            {selectedObjects.length > 1
              ? 'Selection Inspector'
              : singleSelected
                ? 'Object Inspector'
                : 'Terrarium Inspector'}
          </span>
          {selectedObjects.length === 0 && project.placedObjects.length > 0 && (
            <span className="rounded-full bg-[#6b8e6e]/20 px-1.5 py-0.5 font-mono text-[10px] text-[#a7caa9]">
              {project.placedObjects.length}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={toggleRightPanel}
          aria-label="Collapse Inspector"
          className="rounded-md p-1 text-[#8d968c] transition-colors hover:bg-white/[0.06] hover:text-[#eceee9]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {selectedObjects.length > 1 ? (
        <MultiSelectionInspector objects={selectedObjects} />
      ) : singleSelected ? (
        <SelectedObjectInspector obj={singleSelected} />
      ) : (
        <div className="flex-1 space-y-6 overflow-y-auto p-4">
          {activeTool === 'sculpt' && <SculptToolsPanel />}

          {/* Vessel Section */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
                Glass Vessel
              </h3>
              <span className="font-mono text-[10px] text-[#7c857b]">
                {activeSpec.volumeLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {CONTAINER_LIST.map((vessel) => {
                const active = vessel.id === project.containerId
                return (
                  <button
                    key={vessel.id}
                    type="button"
                    onClick={() => setContainer(vessel.id)}
                    className={`rounded-lg border px-2.5 py-2 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/18 font-medium text-[#e9efe9]'
                        : 'border-white/[0.06] bg-[#1b1e1b] text-[#a5aea4] hover:border-white/[0.14] hover:text-[#eceee9]'
                    }`}
                  >
                    {vessel.name}
                  </button>
                )
              })}
            </div>

            {activeSpec.hasLid && (
              <div className="flex items-center justify-between rounded-lg border border-white/[0.06] bg-[#1b1e1b] px-3 py-2">
                <span className="text-xs text-[#b8c0b7]">Cork Stopper Lid</span>
                <button
                  type="button"
                  onClick={toggleLid}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    project.lidClosed
                      ? 'bg-[#6b8e6e]/25 text-[#d7e8d8]'
                      : 'bg-white/[0.06] text-[#9ea79d]'
                  }`}
                >
                  {project.lidClosed ? 'Closed' : 'Removed'}
                </button>
              </div>
            )}
          </section>

          <div className="h-px bg-white/[0.06]" />

          {/* Substrate Layers Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
                Substrate Strata
              </h3>
              <button
                type="button"
                onClick={resetSubstrateDefaults}
                title="Reset substrate layers"
                className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-[#889187] transition-colors hover:bg-white/[0.06] hover:text-[#dce2da]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {project.substrateLayers.map((layer) => {
                const meta = SUBSTRATE_META[layer.type]
                return (
                  <div
                    key={layer.id}
                    className="rounded-xl border border-white/[0.06] bg-[#1b1e1b] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="h-3 w-3 rounded-full border border-white/15"
                          style={{ backgroundColor: meta.swatchColor }}
                        />
                        <span className="text-xs font-medium text-[#dde3dc]">
                          {meta.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSubstrateLayer(layer.id)}
                        className={`relative h-4.5 w-8 rounded-full transition-colors ${
                          layer.enabled ? 'bg-[#6b8e6e]' : 'bg-white/[0.12]'
                        }`}
                        aria-label={`Toggle ${meta.name}`}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 h-3.5 w-3.5 rounded-full bg-[#eceee9] transition-transform ${
                            layer.enabled ? 'translate-x-3.5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>

                    {layer.enabled && (
                      <div className="mt-2.5">
                        <Slider
                          label="Depth"
                          value={layer.thickness}
                          min={meta.minThickness}
                          max={meta.maxThickness}
                          step={0.01}
                          displayValue={`${Math.round(layer.thickness * 100)} mm`}
                          onChange={(val) => setSubstrateThickness(layer.id, val)}
                        />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>

          <div className="h-px bg-white/[0.06]" />

          {/* Lighting & Studio Environment Section */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-1.5">
              <Sun className="h-3.5 w-3.5 text-[#848d83]" />
              <h3 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
                Lighting &amp; Studio
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(LIGHTING_PRESETS) as LightingPreset[]).map((key) => {
                const preset = LIGHTING_PRESETS[key]
                const active = project.environment.lightingPreset === key
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => updateEnvironment({ lightingPreset: key })}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/18 font-medium text-[#e9efe9]'
                        : 'border-white/[0.06] bg-[#1b1e1b] text-[#a5aea4] hover:border-white/[0.14] hover:text-[#eceee9]'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-[#a8afa7]">Studio Backdrop</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(BACKDROP_PALETTE) as StudioBackdrop[]).map((key) => {
                  const item = BACKDROP_PALETTE[key]
                  const active = project.environment.backdrop === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => updateEnvironment({ backdrop: key })}
                      className={`flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-[11px] transition-colors ${
                        active
                          ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/18 text-[#e9efe9]'
                          : 'border-white/[0.06] bg-[#1b1e1b] text-[#a5aea4] hover:border-white/[0.14]'
                      }`}
                    >
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-white/20"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <Slider
              label="Key Light Angle"
              value={project.environment.sunAzimuth}
              min={0}
              max={360}
              step={1}
              displayValue={`${Math.round(project.environment.sunAzimuth)}°`}
              onChange={(sunAzimuth) => updateEnvironment({ sunAzimuth })}
            />

            <Slider
              label="Glass Condensation"
              value={project.environment.condensation ?? 0.35}
              min={0}
              max={1}
              step={0.05}
              displayValue={`${Math.round((project.environment.condensation ?? 0.35) * 100)}%`}
              onChange={(condensation) => updateEnvironment({ condensation })}
            />

            <Slider
              label="Plant Sway"
              value={project.environment.windSway ?? 0.65}
              min={0}
              max={1.5}
              step={0.05}
              displayValue={`${Math.round((project.environment.windSway ?? 0.65) * 100)}%`}
              onChange={(windSway) => updateEnvironment({ windSway })}
            />
          </section>

          {/* Placed Objects Outliner */}
          {project.placedObjects.length > 0 && (
            <>
              <div className="h-px bg-white/[0.06]" />
              <section className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
                    Placed Elements
                  </h3>
                  <span className="font-mono text-[10px] text-[#7c857b]">
                    {project.placedObjects.length}
                  </span>
                </div>
                <div className="max-h-40 space-y-1 overflow-y-auto pr-0.5">
                  {project.placedObjects.map((item) => {
                    const meta = CATALOG_BY_ID[item.assetId]
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => selectObject(item.id)}
                        className="flex w-full items-center justify-between rounded-lg border border-white/[0.05] bg-[#1b1e1b] px-2.5 py-1.5 text-left text-xs text-[#cdd4cc] transition-colors hover:border-white/[0.14] hover:text-white"
                      >
                        <span className="truncate">{meta?.name ?? item.assetId}</span>
                        {item.locked && <Lock className="h-3 w-3 text-[#d4a36a]" />}
                      </button>
                    )
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </aside>
  )
}
