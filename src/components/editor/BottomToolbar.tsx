'use client'

import {
  Grid3x3,
  Magnet,
  Maximize2,
  Mountain,
  MousePointer2,
  Move,
  RotateCcw,
  RotateCw,
} from 'lucide-react'
import { useEditorStore } from '@/stores/editorStore'
import type { ToolMode } from '@/types/terrarium'

const TOOLS: Array<{ id: ToolMode; label: string; icon: typeof MousePointer2 }> = [
  { id: 'select', label: 'Select', icon: MousePointer2 },
  { id: 'move', label: 'Move (W)', icon: Move },
  { id: 'rotate', label: 'Rotate (E)', icon: RotateCw },
  { id: 'scale', label: 'Scale (R)', icon: Maximize2 },
  { id: 'sculpt', label: 'Sculpt (T)', icon: Mountain },
]

export function BottomToolbar() {
  const activeTool = useEditorStore((s) => s.activeTool)
  const setActiveTool = useEditorStore((s) => s.setActiveTool)
  const showGrid = useEditorStore((s) => s.showGrid)
  const toggleGrid = useEditorStore((s) => s.toggleGrid)
  const snapToGrid = useEditorStore((s) => s.snapToGrid)
  const toggleSnap = useEditorStore((s) => s.toggleSnap)
  const requestCameraReset = useEditorStore((s) => s.requestCameraReset)

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
      <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-white/[0.09] bg-[#161816]/90 p-1.5 shadow-2xl backdrop-blur-md">
        {TOOLS.map((tool) => {
          const Icon = tool.icon
          const active = activeTool === tool.id
          return (
            <button
              key={tool.id}
              type="button"
              title={tool.label}
              onClick={() => setActiveTool(tool.id)}
              className={`flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors ${
                active
                  ? 'bg-[#6b8e6e]/25 text-[#e6eee6] ring-1 ring-[#8ab08d]/40'
                  : 'text-[#9aa399] hover:bg-white/[0.06] hover:text-[#eceee9]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{tool.label.split(' ')[0]}</span>
            </button>
          )
        })}

        <span className="mx-1 h-4 w-px bg-white/[0.09]" />

        <button
          type="button"
          title="Reset Camera (F)"
          onClick={requestCameraReset}
          className="flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium text-[#9aa399] transition-colors hover:bg-white/[0.06] hover:text-[#eceee9]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset View</span>
        </button>

        <button
          type="button"
          title="Toggle Studio Grid (G)"
          onClick={toggleGrid}
          className={`flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors ${
            showGrid
              ? 'bg-[#6b8e6e]/25 text-[#e6eee6] ring-1 ring-[#8ab08d]/40'
              : 'text-[#9aa399] hover:bg-white/[0.06] hover:text-[#eceee9]'
          }`}
        >
          <Grid3x3 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Grid</span>
        </button>

        <button
          type="button"
          title="Toggle Grid Snapping"
          onClick={toggleSnap}
          className={`flex h-8 items-center gap-1.5 rounded-xl px-2.5 text-xs font-medium transition-colors ${
            snapToGrid
              ? 'bg-[#6b8e6e]/25 text-[#e6eee6] ring-1 ring-[#8ab08d]/40'
              : 'text-[#9aa399] hover:bg-white/[0.06] hover:text-[#eceee9]'
          }`}
        >
          <Magnet className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Snap</span>
        </button>
      </div>
    </div>
  )
}
