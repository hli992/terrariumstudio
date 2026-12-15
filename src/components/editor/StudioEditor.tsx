'use client'

import { useAuth } from '@clerk/nextjs'
import { useEffect, useRef, useState } from 'react'
import { CONTAINERS } from '@/assets/containers'
import { TerrariumScene } from '@/game/scene/TerrariumScene'
import {
  CLONE_STORAGE_KEY,
  migrateLocalProjectsToCloud,
  saveProjectEverywhere,
} from '@/lib/cloudSync'
import { listProjects, parseProjectJson } from '@/lib/persistence'
import { useEditorStore } from '@/stores/editorStore'
import { createProjectId, useProjectStore } from '@/stores/projectStore'
import type { ContainerId } from '@/types/terrarium'
import { BottomToolbar } from './BottomToolbar'
import { LeftAssetPanel } from './LeftAssetPanel'
import { ProjectsModal } from './ProjectsModal'
import { RightPropertiesPanel } from './RightPropertiesPanel'
import { TopBar } from './TopBar'

export function StudioEditor() {
  const project = useProjectStore((s) => s.project)
  const loadProject = useProjectStore((s) => s.loadProject)
  const setContainer = useProjectStore((s) => s.setContainer)

  const setActiveTool = useEditorStore((s) => s.setActiveTool)
  const toggleGrid = useEditorStore((s) => s.toggleGrid)
  const requestCameraReset = useEditorStore((s) => s.requestCameraReset)
  const cancelPlacement = useEditorStore((s) => s.cancelPlacement)
  const rotatePlacementPreview = useEditorStore((s) => s.rotatePlacementPreview)
  const selectObject = useEditorStore((s) => s.selectObject)
  const selectObjects = useEditorStore((s) => s.selectObjects)
  const setClipboard = useEditorStore((s) => s.setClipboard)
  const setSaveStatus = useEditorStore((s) => s.setSaveStatus)

  const { isLoaded: authLoaded, isSignedIn } = useAuth()
  const signedIn = Boolean(authLoaded && isSignedIn)
  const [hydrated, setHydrated] = useState(false)
  // Skip the autosave kicked off by hydrate's loadProject/setContainer (was spamming empty projects)
  const skipNextSaveRef = useRef(true)
  const migratedRef = useRef(false)

  // Guest-first: hydrate IndexedDB immediately — never block the studio on Clerk
  useEffect(() => {
    let active = true
    const params = new URLSearchParams(window.location.search)
    const vesselParam = params.get('vessel') as ContainerId | null
    const validVessel = vesselParam && vesselParam in CONTAINERS ? vesselParam : null

    const hydrate = async () => {
      try {
        const cloneRaw = sessionStorage.getItem(CLONE_STORAGE_KEY)
        if (cloneRaw) {
          sessionStorage.removeItem(CLONE_STORAGE_KEY)
          const cloned = parseProjectJson(cloneRaw)
          loadProject({
            ...cloned,
            id: cloned.id || createProjectId(),
            updatedAt: new Date().toISOString(),
          })
          setSaveStatus('saved')
          return
        }

        const saved = await listProjects()
        if (!active) return
        if (saved.length > 0 && !validVessel) {
          loadProject(saved[0])
        } else if (validVessel) {
          setContainer(validVessel)
        }
        setSaveStatus('saved')
      } catch {
        if (active) setSaveStatus('error')
      } finally {
        if (active) {
          skipNextSaveRef.current = true
          setHydrated(true)
        }
      }
    }

    void hydrate()
    return () => {
      active = false
    }
  }, [loadProject, setContainer, setSaveStatus])

  // Optional cloud upgrade after sign-in (local guest mode stays fully usable without this)
  useEffect(() => {
    if (!signedIn) {
      migratedRef.current = false
      return
    }
    if (!hydrated || migratedRef.current) return
    let active = true
    migratedRef.current = true

    const migrate = async () => {
      try {
        const cloud = await migrateLocalProjectsToCloud()
        if (!active || cloud.length === 0) return
        const current = useProjectStore.getState().project
        const match = cloud.find((p) => p.id === current.id)
        // Only reload the open project — never jump to an unrelated cloud[0]
        if (match && !(current.updatedAt > match.updatedAt)) {
          loadProject(match)
          skipNextSaveRef.current = true
        }
        setSaveStatus('synced')
      } catch {
        migratedRef.current = false
        // Stay on local IndexedDB
      }
    }

    void migrate()
    return () => {
      active = false
    }
  }, [hydrated, signedIn, loadProject, setSaveStatus])

  // Debounced auto-save — local always; cloud only when signed in
  useEffect(() => {
    if (!hydrated) return
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false
      return
    }
    setSaveStatus('saving')
    const timer = window.setTimeout(() => {
      void saveProjectEverywhere(project, signedIn)
        .then((mode) => setSaveStatus(mode === 'synced' ? 'synced' : 'saved'))
        .catch(() => setSaveStatus('error'))
    }, 650)

    return () => window.clearTimeout(timer)
  }, [project, hydrated, signedIn, setSaveStatus])

  // Global editor keyboard shortcuts (safely ignoring text inputs)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }

      const editor = useEditorStore.getState()
      const projectState = useProjectStore.getState()
      const mod = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()

      if (mod && key === 'z') {
        event.preventDefault()
        if (event.shiftKey) {
          projectState.redo()
        } else {
          projectState.undo()
        }
        return
      }

      if (mod && key === 'y') {
        event.preventDefault()
        projectState.redo()
        return
      }

      if (mod && key === 'd') {
        if (editor.selectedObjectIds.length > 0) {
          event.preventDefault()
          const clones = projectState.duplicatePlacedObjects(editor.selectedObjectIds)
          if (clones.length > 0) selectObjects(clones.map((c) => c.id))
        }
        return
      }

      if (mod && key === 'c') {
        if (editor.selectedObjectIds.length > 0) {
          const copied = projectState.project.placedObjects.filter((o) =>
            editor.selectedObjectIds.includes(o.id)
          )
          if (copied.length > 0) {
            event.preventDefault()
            setClipboard(copied)
          }
        }
        return
      }

      if (mod && key === 'v') {
        if (editor.clipboard.length > 0) {
          event.preventDefault()
          const pasted = projectState.pastePlacedObjects(editor.clipboard)
          if (pasted.length > 0) selectObjects(pasted.map((p) => p.id))
        }
        return
      }

      if (mod && key === 'a') {
        if (projectState.project.placedObjects.length > 0) {
          event.preventDefault()
          selectObjects(projectState.project.placedObjects.map((o) => o.id))
        }
        return
      }

      if (mod || event.altKey) return

      if (event.key === 'Escape') {
        if (editor.projectsModalOpen) {
          editor.setProjectsModalOpen(false)
        } else if (editor.placementAssetId) {
          cancelPlacement()
        } else if (editor.activeTool === 'sculpt') {
          setActiveTool('select')
        } else if (editor.selectedObjectIds.length > 0) {
          selectObject(null)
        }
        return
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        if (editor.selectedObjectIds.length > 0) {
          event.preventDefault()
          projectState.removePlacedObjects(editor.selectedObjectIds)
          selectObject(null)
        }
        return
      }

      if (editor.placementAssetId) {
        if (event.key === '[') {
          rotatePlacementPreview(-Math.PI / 8)
          return
        }
        if (event.key === ']') {
          rotatePlacementPreview(Math.PI / 8)
          return
        }
      }

      switch (key) {
        case 'v':
          setActiveTool('select')
          break
        case 'w':
          setActiveTool('move')
          break
        case 'e':
          setActiveTool('rotate')
          break
        case 'r':
          setActiveTool('scale')
          break
        case 't':
          setActiveTool('sculpt')
          break
        case 'g':
          toggleGrid()
          break
        case 'f':
          requestCameraReset()
          break
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [
    setActiveTool,
    toggleGrid,
    requestCameraReset,
    cancelPlacement,
    rotatePlacementPreview,
    selectObject,
    selectObjects,
    setClipboard,
  ])

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#141614] text-[#eceee9]">
      <TopBar />

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <LeftAssetPanel />

        <main className="relative min-w-0 flex-1 bg-[#161816]">
          <TerrariumScene />
          <BottomToolbar />
        </main>

        <RightPropertiesPanel />
      </div>

      <ProjectsModal />
    </div>
  )
}
