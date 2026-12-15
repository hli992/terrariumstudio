# Terrarium Studio — Future Platform Architecture (Milestone 5 Blueprint)

This document outlines how Terrarium Studio's current client-side architecture (`src/game`, `src/stores`, `src/assets`, `src/lib`) expands cleanly into a full multiplayer/community creative platform without refactoring the 3D rendering engine.

## Architectural Boundary

- **3D Rendering Layer (`src/game/`)**: Pure React Three Fiber + Three.js components consuming serializable props (`ContainerId`, `SubstrateLayer[]`, `PlacedObject[]`, `EnvironmentSettings`). Never imports auth, database, or network SDKs.
- **State Layer (`src/stores/`)**: `projectStore` owns the serializable `TerrariumProject` document and undo/redo history; `editorStore` owns transient UI/viewport state (tool mode, selection, clipboard, panels).
- **Persistence Adapter (`src/lib/persistence.ts`)**: Currently writes `TerrariumProject` documents to IndexedDB (`terrarium-studio-db`). Cloud sync plugs in behind this same interface.

## 1. Authentication (Better Auth or Clerk)

- Add middleware and `/sign-in`, `/sign-up`, and `/profile` routes under `src/app/` without touching `/studio` or `src/game/`.
- Anonymous users continue building in `/studio` with IndexedDB local saves; signing in triggers a one-time local-to-cloud migration via `listProjects()`.

## 2. Cloud Persistence (Neon PostgreSQL + Drizzle ORM)

The existing `TerrariumProject` schema (`schemaVersion: 1`) maps directly to a relational + JSONB schema:

- `users`: `id`, `handle`, `display_name`, `xp`, `level`, `created_at`
- `terrariums`: `id`, `owner_id`, `name`, `container_id`, `is_public`, `thumbnail_url`, `schema_version`, `data` (`jsonb` storing `lidClosed`, `substrateLayers`, `environment`, `placedObjects`), `updated_at`
- `user_inventory`: `(user_id, asset_id, unlocked_at)`
- `user_achievements`: `(user_id, achievement_id, earned_at)`
- `terrarium_likes` & `terrarium_bookmarks`: `(user_id, terrarium_id, created_at)`

Sync strategy: keep IndexedDB as the optimistic local write-through cache, and push debounced `PUT /api/terrariums/:id` updates when authenticated, resolving conflicts via `updatedAt` timestamps.

## 3. Media & Asset Storage (Cloudflare R2)

- **Thumbnails & Community Screenshots**: `exportViewportPng` can upload a WebP/PNG blob via a presigned R2 URL when a user publishes a terrarium to the gallery, storing the public CDN URL in `terrariums.thumbnail_url`.
- **Future High-Detail GLTF/GLB Assets**: `CatalogAsset` in `src/assets/catalog.ts` can add an optional `glbUrl?: string` field loaded lazily via `@react-three/drei`'s `useGLTF`, falling back to the current procedural models when offline.

## 4. Progression, Inventory & Unlocks

`src/types/terrarium.ts` already includes `rarity: AssetRarity` and `unlock?: AssetUnlockRequirement` (`level`, `achievementId`) on every `CatalogAsset`.

- Add a `playerStore` (hydrated from `/api/me/progression`) holding `{ level, xp, unlockedAssetIds, achievements }`.
- `LeftAssetPanel` filters/badges locked assets using `CatalogAsset.unlock` without changing any 3D placement code.

## 5. Community Gallery & Visiting Creations

- Add `/gallery` and `/terrarium/[id]` routes under `src/app/`.
- `/terrarium/[id]` mounts a read-only `TerrariumScene` (or `TerrariumPreviewCanvas`) hydrated from `GET /api/terrariums/:id`, with optional "Clone to Studio" support that copies the `TerrariumProject` JSON into the user's own `projectStore`.
