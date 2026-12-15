'use client'

import { SignInButton, SignUpButton, UserButton, useAuth } from '@clerk/nextjs'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Camera,
  Check,
  FolderOpen,
  Pencil,
  Redo2,
  Settings,
  Undo2,
  X,
} from 'lucide-react'
import { BrandMark } from '@/components/layout/BrandMark'
import { PublishShareButton } from '@/components/editor/PublishShareButton'
import { Slider } from '@/components/ui/Slider'
import { exportViewportPng } from '@/lib/export'
import { useEditorStore } from '@/stores/editorStore'
import { useProjectStore } from '@/stores/projectStore'

export function TopBar() {
  const project = useProjectStore((s) => s.project)
  const canUndo = useProjectStore((s) => s.past.length > 0)
  const canRedo = useProjectStore((s) => s.future.length > 0)
  const undo = useProjectStore((s) => s.undo)
  const redo = useProjectStore((s) => s.redo)
  const setProjectName = useProjectStore((s) => s.setProjectName)
  const updateEnvironment = useProjectStore((s) => s.updateEnvironment)

  const settingsOpen = useEditorStore((s) => s.settingsOpen)
  const setSettingsOpen = useEditorStore((s) => s.setSettingsOpen)
  const setProjectsModalOpen = useEditorStore((s) => s.setProjectsModalOpen)
  const saveStatus = useEditorStore((s) => s.saveStatus)
  const { isLoaded: authLoaded, isSignedIn } = useAuth()
  const signedIn = Boolean(authLoaded && isSignedIn)

  const [editingName, setEditingName] = useState(false)
  const [draftName, setDraftName] = useState(project.name)
  const [exportFeedback, setExportFeedback] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    setDraftName(project.name)
  }, [project.name])

  useEffect(() => {
    if (editingName) {
      inputRef.current?.focus()
      inputRef.current?.select()
    }
  }, [editingName])

  const commitName = () => {
    setProjectName(draftName)
    setEditingName(false)
  }

  const handleCaptureScreenshot = () => {
    if (exportViewportPng(project.name)) {
      setExportFeedback(true)
      window.setTimeout(() => setExportFeedback(false), 1800)
    }
  }

  const statusLabel =
    saveStatus === 'saving'
      ? 'Saving…'
      : saveStatus === 'synced'
        ? 'Synced to cloud'
        : saveStatus === 'saved'
          ? signedIn
            ? 'Saved locally (cloud pending)'
            : 'Guest · saved locally'
          : saveStatus === 'error'
            ? 'Save unavailable'
            : signedIn
              ? 'Ready'
              : 'Guest mode'

  const statusDotClass =
    saveStatus === 'saving'
      ? 'bg-amber-400 animate-pulse'
      : saveStatus === 'error'
        ? 'bg-red-400'
        : saveStatus === 'synced'
          ? 'bg-[#7aa37d]'
          : 'bg-[#7aa37d]'

  return (
    <header className="relative z-30 flex h-13 shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#161816]/95 px-4 backdrop-blur-md">
      {/* Left: Brand, Projects drawer & editable project name */}
      <div className="flex items-center gap-2.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#eceee9] transition-opacity hover:opacity-85"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1e221e] text-[#dce2da]">
            <BrandMark className="h-4 w-4" />
          </span>
          <span className="hidden text-sm font-medium tracking-tight sm:inline">
            Terrarium Studio
          </span>
        </Link>

        <span className="h-4 w-px bg-white/[0.09]" />

        <button
          type="button"
          onClick={() => setProjectsModalOpen(true)}
          title="Open Saved Terrariums"
          className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/[0.07] bg-[#1c1f1c] px-2.5 text-xs text-[#b8c0b7] transition-colors hover:border-white/[0.14] hover:text-[#eceee9]"
        >
          <FolderOpen className="h-3.5 w-3.5 text-[#8ab08d]" />
          <span className="hidden md:inline">Projects</span>
        </button>

        {editingName ? (
          <input
            ref={inputRef}
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitName()
              if (e.key === 'Escape') {
                setDraftName(project.name)
                setEditingName(false)
              }
            }}
            className="w-44 rounded-md border border-[#8ab08d]/50 bg-[#1e221e] px-2 py-1 text-xs font-medium text-[#eceee9] outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setEditingName(true)}
            title="Click to rename project"
            className="group flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#c5ccc4] transition-colors hover:bg-white/[0.05] hover:text-[#eceee9]"
          >
            <span className="max-w-[160px] truncate">{project.name}</span>
            <Pencil className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-60" />
          </button>
        )}
      </div>

      {/* Right: Undo/Redo, save indicator, screenshot, settings */}
      <div className="flex items-center gap-1.5">
        <div className="mr-1 flex items-center gap-0.5 rounded-lg border border-white/[0.06] bg-[#1b1e1b] p-0.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={undo}
            title="Undo (Ctrl+Z)"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#b8c0b7] transition-colors hover:bg-white/[0.06] hover:text-[#eceee9] disabled:cursor-not-allowed disabled:text-[#555d54] disabled:hover:bg-transparent"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={redo}
            title="Redo (Ctrl+Shift+Z)"
            className="flex h-7 w-7 items-center justify-center rounded-md text-[#b8c0b7] transition-colors hover:bg-white/[0.06] hover:text-[#eceee9] disabled:cursor-not-allowed disabled:text-[#555d54] disabled:hover:bg-transparent"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <span className="hidden items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] text-[#8d968c] sm:inline-flex">
          <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`} />
          {statusLabel}
        </span>

        <button
          type="button"
          onClick={handleCaptureScreenshot}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1e221e] px-3 text-xs font-medium text-[#dce2da] transition-colors hover:border-white/[0.15] hover:bg-[#252a25]"
        >
          {exportFeedback ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#8ab08d]" />
              <span>Saved PNG</span>
            </>
          ) : (
            <>
              <Camera className="h-3.5 w-3.5 text-[#9ca59b]" />
              <span className="hidden sm:inline">Export PNG</span>
            </>
          )}
        </button>

        <PublishShareButton />

        {signedIn ? (
          <UserButton
            appearance={{
              elements: {
                avatarBox: 'h-8 w-8 rounded-lg',
              },
            }}
          />
        ) : (
          <div className="ml-1 flex items-center gap-1.5">
            <span
              className="hidden rounded-md border border-white/[0.06] bg-[#1b1e1b] px-2 py-1 text-[10px] tracking-wide text-[#8d968c] sm:inline"
              title="Full studio works without an account. Sign in only to sync across devices."
            >
              Guest
            </span>
            {authLoaded && (
              <>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="inline-flex h-8 items-center rounded-lg border border-white/[0.08] bg-[#1e221e] px-3 text-xs font-medium text-[#dce2da] transition-colors hover:border-white/[0.15]"
                  >
                    Sign in
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button
                    type="button"
                    className="hidden h-8 items-center rounded-lg border border-[#8ab08d]/35 bg-[#6b8e6e]/20 px-3 text-xs font-medium text-[#e6eee6] transition-colors hover:bg-[#6b8e6e]/30 sm:inline-flex"
                  >
                    Sign up
                  </button>
                </SignUpButton>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setSettingsOpen(!settingsOpen)}
          aria-label="Viewport settings"
          className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
            settingsOpen
              ? 'border-[#8ab08d]/45 bg-[#6b8e6e]/20 text-[#e4ece4]'
              : 'border-white/[0.08] bg-[#1e221e] text-[#a5aea4] hover:border-white/[0.15] hover:text-[#eceee9]'
          }`}
        >
          <Settings className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Settings popover */}
      {settingsOpen && (
        <div className="absolute top-14 right-4 z-50 w-68 rounded-xl border border-white/[0.09] bg-[#1a1d1a]/95 p-4 shadow-2xl backdrop-blur-lg">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-medium tracking-wide text-[#dce2da]">
              Render Settings
            </h3>
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="rounded p-1 text-[#8d968c] hover:bg-white/[0.06] hover:text-[#eceee9]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            <Slider
              label="Glass Transmission"
              value={project.environment.glassClarity}
              min={0.72}
              max={0.98}
              step={0.01}
              displayValue={`${Math.round(project.environment.glassClarity * 100)}%`}
              onChange={(glassClarity) => updateEnvironment({ glassClarity })}
            />

            <Slider
              label="Exposure"
              value={project.environment.exposure}
              min={0.7}
              max={1.45}
              step={0.05}
              displayValue={project.environment.exposure.toFixed(2)}
              onChange={(exposure) => updateEnvironment({ exposure })}
            />

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-[#a8afa7]">Studio Shadows</span>
              <button
                type="button"
                onClick={() =>
                  updateEnvironment({ showShadows: !project.environment.showShadows })
                }
                className={`relative h-5 w-9 rounded-full transition-colors ${
                  project.environment.showShadows ? 'bg-[#6b8e6e]' : 'bg-white/[0.12]'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-[#eceee9] transition-transform ${
                    project.environment.showShadows ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
