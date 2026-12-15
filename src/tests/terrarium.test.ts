import { describe, expect, it } from 'vitest'
import { ASSET_CATALOG } from '../assets/catalog'
import { CONTAINER_LIST, CONTAINERS, sampleProfileRadius } from '../assets/containers'
import { computeSubstrateSlices, DEFAULT_SUBSTRATE_LAYERS } from '../assets/substrate'
import {
  clampPositionToVessel,
  getTerrainSurfaceY,
  sculptHeightOffset,
} from '../game/placement/constraints'
import { STARTER_PRESETS, buildProjectFromPreset } from '../assets/presets'
import { shouldPushLocalOverRemote } from '../lib/cloudSync'
import { parseProjectJson } from '../lib/persistence'
import { useProjectStore } from '../stores/projectStore'

describe('Container geometry & interior profiles', () => {
  it('defines four distinct containers with valid positive interior radii', () => {
    expect(CONTAINER_LIST).toHaveLength(4)
    for (const spec of CONTAINER_LIST) {
      const rBottom = spec.getInteriorRadiusAtY(spec.baseY + 0.05)
      const rMid = spec.getInteriorRadiusAtY(spec.height * 0.5)
      expect(rBottom).toBeGreaterThan(0.3)
      expect(rMid).toBeGreaterThan(0.3)
      expect(rBottom).toBeLessThan(spec.maxRadius)
    }
  })

  it('interpolates profile radius smoothly and clamps endpoints', () => {
    const pts = [
      { r: 1.0, y: 0 },
      { r: 2.0, y: 1 },
    ]
    expect(sampleProfileRadius(pts, -1)).toBe(1.0)
    expect(sampleProfileRadius(pts, 0.5)).toBeCloseTo(1.5)
    expect(sampleProfileRadius(pts, 5)).toBe(2.0)
  })
})

describe('Substrate stacking math', () => {
  it('stacks enabled layers contiguously and respects maxFillHeight', () => {
    const bowl = CONTAINERS['open-bowl']
    const slices = computeSubstrateSlices(DEFAULT_SUBSTRATE_LAYERS, bowl.baseY, 0.4)
    expect(slices.length).toBeGreaterThan(0)
    expect(slices[0].isBottommost).toBe(true)
    expect(slices[slices.length - 1].isTopmost).toBe(true)

    for (let i = 1; i < slices.length; i++) {
      expect(slices[i].yBottom).toBeCloseTo(slices[i - 1].yTop)
    }
    const topSlice = slices[slices.length - 1]
    expect(topSlice.yTop - bowl.baseY).toBeLessThanOrEqual(0.4001)
  })
})

describe('Project store', () => {
  it('switches containers, toggles lid, and clamps substrate thickness', () => {
    const store = useProjectStore.getState()
    store.setContainer('closed-jar')
    expect(useProjectStore.getState().project.containerId).toBe('closed-jar')

    const initialLid = useProjectStore.getState().project.lidClosed
    store.toggleLid()
    expect(useProjectStore.getState().project.lidClosed).toBe(!initialLid)

    store.setSubstrateThickness('layer-gravel', 99)
    const gravel = useProjectStore
      .getState()
      .project.substrateLayers.find((l) => l.id === 'layer-gravel')
    expect(gravel?.thickness).toBe(0.35)
  })

  it('places, clamps, duplicates, locks, resets, and deletes objects inside vessels', () => {
    const placeable = ASSET_CATALOG.filter((a) => Boolean(a.modelType))
    expect(placeable.length).toBeGreaterThanOrEqual(12)
    const animals = ASSET_CATALOG.filter((a) => a.category === 'animals')
    expect(animals.map((a) => a.modelType)).toEqual(
      expect.arrayContaining(['snail', 'dart-frog', 'isopod', 'stag-beetle'])
    )

    const terrainY = getTerrainSurfaceY(0, 0, 'open-bowl', DEFAULT_SUBSTRATE_LAYERS)
    expect(terrainY).toBeGreaterThan(CONTAINERS['open-bowl'].baseY)

    // Extreme out-of-bounds position gets clamped inside the vessel
    const clamped = clampPositionToVessel([10, terrainY, 10], 'geometric', 0.22, 1)
    expect(Math.hypot(clamped[0], clamped[2])).toBeLessThan(
      CONTAINERS.geometric.getInteriorRadiusAtY(clamped[1])
    )

    const store = useProjectStore.getState()
    store.setContainer('open-bowl')
    const created = store.addPlacedObject('plant-small-fern', [0.1, terrainY, 0.1])
    expect(created).not.toBeNull()
    const id = created!.id

    store.updatePlacedObject(id, { position: [5, terrainY, 0], scale: [1.3, 1.3, 1.3] })
    const updated = useProjectStore.getState().project.placedObjects.find((o) => o.id === id)!
    expect(updated.position[0]).toBeLessThan(CONTAINERS['open-bowl'].maxRadius)
    expect(updated.scale[0]).toBeCloseTo(1.3)

    const dup = useProjectStore.getState().duplicatePlacedObject(id)
    expect(dup).not.toBeNull()
    expect(dup!.id).not.toBe(id)

    useProjectStore.getState().toggleLockObject(id)
    expect(
      useProjectStore.getState().project.placedObjects.find((o) => o.id === id)?.locked
    ).toBe(true)

    useProjectStore.getState().resetObjectTransform(id)
    expect(
      useProjectStore.getState().project.placedObjects.find((o) => o.id === id)?.scale
    ).toEqual([1, 1, 1])

    // Locked object is protected from deletion until unlocked
    useProjectStore.getState().removePlacedObject(id)
    expect(
      useProjectStore.getState().project.placedObjects.find((o) => o.id === id)
    ).toBeDefined()

    useProjectStore.getState().toggleLockObject(id)
    useProjectStore.getState().removePlacedObject(id)
    useProjectStore.getState().removePlacedObject(dup!.id)
    expect(useProjectStore.getState().project.placedObjects).toHaveLength(0)
  })

  it('supports undo/redo history, batch paste/delete, and project JSON parsing', () => {
    const store = useProjectStore.getState()
    const fresh = store.createNewProject('History Check', 'cylinder-jar')
    expect(useProjectStore.getState().past).toHaveLength(0)

    const terrainY = getTerrainSurfaceY(0, 0, 'cylinder-jar', fresh.substrateLayers)
    const first = useProjectStore
      .getState()
      .addPlacedObject('plant-fittonia', [0, terrainY, 0])!
    expect(useProjectStore.getState().project.placedObjects).toHaveLength(1)
    expect(useProjectStore.getState().past.length).toBeGreaterThan(0)

    useProjectStore.getState().undo()
    expect(useProjectStore.getState().project.placedObjects).toHaveLength(0)

    useProjectStore.getState().redo()
    expect(useProjectStore.getState().project.placedObjects).toHaveLength(1)

    const pasted = useProjectStore.getState().pastePlacedObjects([first])
    expect(pasted).toHaveLength(1)
    expect(useProjectStore.getState().project.placedObjects).toHaveLength(2)

    useProjectStore
      .getState()
      .removePlacedObjects([first.id, pasted[0].id])
    expect(useProjectStore.getState().project.placedObjects).toHaveLength(0)

    const project = useProjectStore.getState().project
    const serialized = JSON.stringify(project)
    const parsed = parseProjectJson(serialized)
    expect(parsed.name).toBe('History Check')
    expect(parsed.containerId).toBe('cylinder-jar')
    expect(parsed.terrainSculpt).toEqual([])
    expect(parsed.environment.condensation).toBeDefined()
    expect(parsed.updatedAt).toBe(project.updatedAt)
    expect(() => parseProjectJson('{"bad":true}')).toThrow()
  })

  it('migrates local over remote only when newer or missing', () => {
    expect(shouldPushLocalOverRemote('2026-01-02T00:00:00.000Z', undefined)).toBe(true)
    expect(
      shouldPushLocalOverRemote('2026-01-02T00:00:00.000Z', '2026-01-01T00:00:00.000Z')
    ).toBe(true)
    expect(
      shouldPushLocalOverRemote('2026-01-01T00:00:00.000Z', '2026-01-02T00:00:00.000Z')
    ).toBe(false)
    expect(
      shouldPushLocalOverRemote('2026-01-01T00:00:00.000Z', '2026-01-01T00:00:00.000Z')
    ).toBe(false)
  })

  it('applies sculpt stamps and loads starter presets', () => {
    expect(sculptHeightOffset(0, 0, [{ x: 0, z: 0, radius: 0.3, strength: 0.1 }])).toBeGreaterThan(
      0.05
    )
    expect(STARTER_PRESETS.length).toBeGreaterThanOrEqual(4)
    const built = buildProjectFromPreset(STARTER_PRESETS[0])
    expect(built.placedObjects.length).toBeGreaterThan(0)
    expect(built.terrainSculpt).toEqual([])

    const store = useProjectStore.getState()
    store.createNewProject('Sculpt Test', 'open-bowl')
    const before = getTerrainSurfaceY(
      0.1,
      0.1,
      'open-bowl',
      useProjectStore.getState().project.substrateLayers,
      []
    )
    store.addSculptStamp({ x: 0.1, z: 0.1, radius: 0.25, strength: 0.08 })
    const after = getTerrainSurfaceY(
      0.1,
      0.1,
      'open-bowl',
      useProjectStore.getState().project.substrateLayers,
      useProjectStore.getState().project.terrainSculpt
    )
    expect(after).toBeGreaterThan(before)
  })
})
