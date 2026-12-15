'use client'

import { useAuth } from '@clerk/nextjs'
import { useEffect, useRef, useState } from 'react'
import { Download, FolderOpen, Plus, Sparkles, Trash2, Upload, X } from 'lucide-react'
import { CONTAINER_LIST, CONTAINERS } from '@/assets/containers'
import { buildProjectFromPreset, STARTER_PRESETS } from '@/assets/presets'
import {
  deleteProjectEverywhere,
  fetchCloudProjects,
  saveProjectEverywhere,
} from '@/lib/cloudSync'
import { exportProjectJson } from '@/lib/export'
import { listProjects, parseProjectJson } from '@/lib/persistence'
import { useEditorStore } from '@/stores/editorStore'
import { createProjectId, useProjectStore } from '@/stores/projectStore'
import type { ContainerId, TerrariumProject } from '@/types/terrarium'

export function ProjectsModal() {
  const open = useEditorStore((s) => s.projectsModalOpen)
  const setOpen = useEditorStore((s) => s.setProjectsModalOpen)
  const selectObject = useEditorStore((s) => s.selectObject)
  const { isLoaded: authLoaded, isSignedIn } = useAuth()
  const signedIn = Boolean(authLoaded && isSignedIn)

  const currentProject = useProjectStore((s) => s.project)
  const loadProject = useProjectStore((s) => s.loadProject)
  const createNewProject = useProjectStore((s) => s.createNewProject)

  const [savedProjects, setSavedProjects] = useState<TerrariumProject[]>([])
  const [newName, setNewName] = useState('')
  const [newVessel, setNewVessel] = useState<ContainerId>('geometric')
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const refreshList = async () => {
    try {
      if (signedIn) {
        try {
          const cloud = await fetchCloudProjects()
          setSavedProjects(cloud)
          return
        } catch {
          // Fall through to local list
        }
      }
      const items = await listProjects()
      setSavedProjects(items)
    } catch {
      setError('Unable to read saved terrariums.')
    }
  }

  useEffect(() => {
    if (open) {
      setError(null)
      void refreshList()
    }
  }, [open, signedIn])

  if (!open) return null

  const handleCreate = async () => {
    const fresh = createNewProject(newName.trim() || 'New Terrarium', newVessel)
    selectObject(null)
    try {
      await saveProjectEverywhere(fresh, signedIn)
      await refreshList()
    } catch {
      // Save indicator handles storage fallback
    }
    setNewName('')
    setOpen(false)
  }

  const handleOpen = (proj: TerrariumProject) => {
    loadProject(proj)
    selectObject(null)
    setOpen(false)
  }

  const handleLoadPreset = async (presetId: string) => {
    const preset = STARTER_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    const built = buildProjectFromPreset(preset)
    try {
      await saveProjectEverywhere(built, signedIn)
      loadProject(built)
      selectObject(null)
      await refreshList()
      setOpen(false)
    } catch {
      setError('Could not save starter preset.')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteProjectEverywhere(id, signedIn)
      const remaining = signedIn
        ? await fetchCloudProjects().catch(() => listProjects())
        : await listProjects()
      setSavedProjects(remaining)
      if (id === currentProject.id) {
        if (remaining.length > 0) {
          loadProject(remaining[0])
        } else {
          const fresh = createNewProject('Mossy Apothecary', 'geometric')
          await saveProjectEverywhere(fresh, signedIn)
        }
        selectObject(null)
      }
    } catch {
      setError('Could not delete project.')
    }
  }

  const handleImportFile = async (file: File) => {
    try {
      const text = await file.text()
      const imported = parseProjectJson(text)
      const withNewId: TerrariumProject = {
        ...imported,
        id: createProjectId(),
      }
      await saveProjectEverywhere(withNewId, signedIn)
      loadProject(withNewId)
      selectObject(null)
      await refreshList()
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import project file.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/[0.09] bg-[#171a17] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
          <div>
            <div>
              <h2 className="text-sm font-medium text-[#eceee9]">
                {signedIn ? 'Cloud Terrariums' : 'Saved Terrariums'}
              </h2>
              <p className="mt-0.5 text-[11px] text-[#7f887e]">
                {signedIn
                  ? 'Synced to your account · also kept in this browser'
                  : 'Guest mode · stored in this browser only'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleImportFile(file)
                e.target.value = ''
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1f231f] px-2.5 text-xs text-[#cfd6ce] transition-colors hover:border-white/[0.15] hover:text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import</span>
            </button>
            <button
              type="button"
              onClick={() => exportProjectJson(currentProject)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1f231f] px-2.5 text-xs text-[#cfd6ce] transition-colors hover:border-white/[0.15] hover:text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="ml-1 rounded-lg p-1.5 text-[#8d968c] hover:bg-white/[0.06] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* New project bar */}
        <div className="border-b border-white/[0.07] bg-[#1b1f1b]/60 px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void handleCreate()
              }}
              placeholder="New terrarium name…"
              className="h-8 min-w-[160px] flex-1 rounded-lg border border-white/[0.08] bg-[#141614] px-3 text-xs text-[#eceee9] placeholder:text-[#6e776d] focus:border-[#8ab08d]/50 focus:outline-none"
            />
            <select
              value={newVessel}
              onChange={(e) => setNewVessel(e.target.value as ContainerId)}
              className="h-8 rounded-lg border border-white/[0.08] bg-[#141614] px-2.5 text-xs text-[#dce2da] focus:border-[#8ab08d]/50 focus:outline-none"
            >
              {CONTAINER_LIST.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => void handleCreate()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#739676] px-3 text-xs font-medium text-[#111511] transition-colors hover:bg-[#85aa88]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New</span>
            </button>
          </div>
          {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
        </div>

        {/* Starter presets */}
        <div className="border-b border-white/[0.07] px-5 py-3.5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-[#848d83] uppercase">
            <Sparkles className="h-3.5 w-3.5 text-[#8ab08d]" />
            <span>Starter Presets</span>
          </div>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {STARTER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => void handleLoadPreset(preset.id)}
                className="rounded-xl border border-white/[0.06] bg-[#1c201c] px-3 py-2.5 text-left transition-colors hover:border-[#8ab08d]/40 hover:bg-[#222822]"
              >
                <span className="block text-xs font-medium text-[#e6eae5]">
                  {preset.name}
                </span>
                <span className="mt-0.5 block text-[11px] text-[#848d83]">
                  {preset.subtitle}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Saved projects list */}
        <div className="flex-1 overflow-y-auto p-4">
          {savedProjects.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#7c857b]">
              Your current session will appear here automatically as you build.
            </div>
          ) : (
            <div className="space-y-2">
              {savedProjects.map((proj) => {
                const isCurrent = proj.id === currentProject.id
                const vesselName = CONTAINERS[proj.containerId]?.name ?? proj.containerId
                const dateLabel = new Date(proj.updatedAt).toLocaleString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
                return (
                  <div
                    key={proj.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                      isCurrent
                        ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/12'
                        : 'border-white/[0.06] bg-[#1c201c] hover:border-white/[0.14]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpen(proj)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-[#141614] text-[#8ab08d]">
                        <FolderOpen className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="truncate text-xs font-medium text-[#eceee9]">
                            {proj.name}
                          </span>
                          {isCurrent && (
                            <span className="rounded bg-[#6b8e6e]/25 px-1.5 py-0.5 text-[10px] text-[#b4d6b6]">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-[#848d83]">
                          {vesselName} · {proj.placedObjects.length} item
                          {proj.placedObjects.length === 1 ? '' : 's'} · {dateLabel}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => void handleDelete(proj.id)}
                      title="Delete project"
                      className="rounded-lg p-1.5 text-[#7f887e] transition-colors hover:bg-red-500/15 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
