'use client'

import type { CatalogAsset, ContainerId, PlaceableModelType } from '@/types/terrarium'

function VesselThumb({ id }: { id: ContainerId }) {
  if (id === 'open-bowl') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
        <path
          d="M12 14C7 22 9 34 17 39H31C39 34 41 22 36 14H12Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <path d="M12 31H36" stroke="#8ab08d" strokeWidth="1.3" strokeOpacity="0.65" />
      </svg>
    )
  }
  if (id === 'cylinder-jar') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
        <path
          d="M18 9H30V13L34 17V39C34 40.1 33.1 41 32 41H16C14.9 41 14 40.1 14 39V17L18 13V9Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <path d="M14 32H34" stroke="#8ab08d" strokeWidth="1.3" strokeOpacity="0.65" />
      </svg>
    )
  }
  if (id === 'closed-jar') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
        <rect
          x="17"
          y="7"
          width="14"
          height="5"
          rx="1.5"
          fill="#a9845c"
          fillOpacity="0.7"
          stroke="#c8a57d"
          strokeWidth="1.1"
        />
        <path
          d="M18 12H30L34 17V39C34 40.1 33.1 41 32 41H16C14.9 41 14 40.1 14 39V17L18 12Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <path d="M14 32H34" stroke="#8ab08d" strokeWidth="1.3" strokeOpacity="0.65" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
      <path
        d="M18 9H30L38 20L34 39H14L10 20L18 9Z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="currentColor"
        fillOpacity="0.06"
      />
      <path
        d="M18 9L16 20L14 39M30 9L32 20L34 39M10 20H38"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <path d="M13 31H35" stroke="#8ab08d" strokeWidth="1.3" strokeOpacity="0.65" />
    </svg>
  )
}

function BotanicalThumb({ type }: { type: PlaceableModelType }) {
  switch (type) {
    case 'small-fern':
    case 'large-fern':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path
            d="M24 39C24 27 17 17 9 14M24 39C24 26 31 17 39 14M24 39V10"
            stroke="#5e8d55"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M18 24L13 21M16 19L11 17M30 24L35 21M32 19L37 17M24 20L19 16M24 20L29 16M24 14L20 11M24 14L28 11"
            stroke={type === 'large-fern' ? '#79a86d' : '#8ab87e'}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'fittonia':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path d="M24 38C15 34 11 23 18 14C25 18 29 27 24 38Z" fill="#3a6643" stroke="#d5e0d4" strokeWidth="1.1" />
          <path d="M24 38C33 34 37 23 30 14C23 18 19 27 24 38Z" fill="#2e5437" stroke="#d5e0d4" strokeWidth="1.1" />
          <path d="M18 16L23 34M30 16L25 34" stroke="#e4ede3" strokeWidth="0.9" strokeOpacity="0.8" />
        </svg>
      )
    case 'pilea':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path d="M24 39V22M24 32L14 23M24 30L34 21" stroke="#6c875c" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="24" cy="15" r="6" fill="#5e8c53" stroke="#8cb97f" strokeWidth="1.1" />
          <circle cx="13" cy="22" r="5" fill="#4f7c46" stroke="#7ea873" strokeWidth="1.1" />
          <circle cx="35" cy="20" r="5.2" fill="#56824c" stroke="#85b07a" strokeWidth="1.1" />
        </svg>
      )
    case 'ivy':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path d="M10 34C16 20 26 14 38 22" stroke="#4c6b41" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M18 22L15 15L21 17L24 12L25 18L30 17L24 23Z" fill="#477242" />
          <path d="M29 24L33 19L35 24L40 25L35 28L34 33L29 28Z" fill="#3c6138" />
        </svg>
      )
    case 'succulent':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <circle cx="24" cy="26" r="11" fill="#5d806a" fillOpacity="0.35" />
          <path d="M24 12L28 24L24 27L20 24L24 12Z" fill="#83a88a" />
          <path d="M36 22L26 28L23 25L27 20L36 22Z" fill="#709679" />
          <path d="M12 22L22 28L25 25L21 20L12 22Z" fill="#709679" />
          <path d="M31 36L24 27L28 24L34 30L31 36Z" fill="#5f846a" />
          <path d="M17 36L24 27L20 24L14 30L17 36Z" fill="#5f846a" />
        </svg>
      )
    case 'cushion-moss':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path d="M8 34C8 24 15 18 23 18C31 18 37 24 37 34H8Z" fill="#5a8247" />
          <path d="M22 35C22 27 27 23 33 23C38 23 41 27 41 35H22Z" fill="#6b9454" />
        </svg>
      )
    case 'sheet-moss':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path d="M6 33C11 27 19 29 25 26C31 23 38 26 42 33C35 37 13 37 6 33Z" fill="#4f733f" />
          <path d="M12 31C18 28 26 29 35 31" stroke="#76a060" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      )
    case 'river-stones':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <ellipse cx="21" cy="29" rx="11" ry="7" fill="#88847c" />
          <ellipse cx="32" cy="31" rx="7" ry="5" fill="#6e6b65" />
          <ellipse cx="26" cy="21" rx="6" ry="4" fill="#9c968b" />
        </svg>
      )
    case 'slate-rocks':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <polygon points="10,35 18,17 34,21 38,35" fill="#4a5054" stroke="#6d7479" strokeWidth="1" />
          <polygon points="18,29 24,13 36,18 32,29" fill="#3a3f42" stroke="#636a6f" strokeWidth="1" />
        </svg>
      )
    case 'driftwood':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path
            d="M9 34C17 29 26 25 38 14M22 27L28 13M16 30L12 22"
            stroke="#8a6e54"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'small-branches':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path
            d="M22 39L26 24L34 11M25 27L16 17M29 19L23 12"
            stroke="#7b614b"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )
    case 'stepping-stones':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <ellipse cx="16" cy="31" rx="8" ry="4" fill="#8e8980" />
          <ellipse cx="30" cy="24" rx="7" ry="3.5" fill="#9e998f" />
          <ellipse cx="22" cy="17" rx="5.5" ry="2.8" fill="#7c776f" />
        </svg>
      )
    case 'woodland-mushrooms':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <path d="M21 37V25M31 37V29" stroke="#dfd6c5" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M13 25C13 18 29 18 29 25H13Z" fill="#b87c5a" />
          <path d="M25 29C25 24 37 24 37 29H25Z" fill="#c98d6a" />
        </svg>
      )
    case 'snail':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <ellipse cx="18" cy="32" rx="10" ry="5" fill="#c4b49a" />
          <circle cx="30" cy="24" r="9" fill="#8b6a4a" stroke="#a88462" strokeWidth="1.2" />
          <circle cx="30" cy="24" r="4.5" fill="#6f5339" fillOpacity="0.45" />
          <path d="M12 26V18M16 27V17" stroke="#b7a68c" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="12" cy="16" r="1.6" fill="#3a342c" />
          <circle cx="16" cy="15" r="1.6" fill="#3a342c" />
        </svg>
      )
    case 'dart-frog':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <ellipse cx="24" cy="28" rx="12" ry="8" fill="#2f6f8e" />
          <circle cx="33" cy="22" r="5" fill="#2a6280" />
          <circle cx="35" cy="20" r="1.5" fill="#1a1a18" />
          <circle cx="20" cy="26" r="2.2" fill="#d4a12e" />
          <circle cx="26" cy="30" r="1.8" fill="#d4a12e" />
        </svg>
      )
    case 'isopod':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <ellipse cx="14" cy="28" rx="4" ry="5" fill="#5a4c3d" />
          <ellipse cx="20" cy="27" rx="4.2" ry="5.5" fill="#6a5a48" />
          <ellipse cx="26" cy="27" rx="4.2" ry="5.5" fill="#5a4c3d" />
          <ellipse cx="32" cy="28" rx="4" ry="5" fill="#6a5a48" />
          <ellipse cx="37" cy="29" rx="3" ry="3.5" fill="#4e4135" />
        </svg>
      )
    case 'stag-beetle':
      return (
        <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10">
          <ellipse cx="28" cy="28" rx="9" ry="6" fill="#2a2622" />
          <ellipse cx="18" cy="28" rx="6" ry="5" fill="#1f1c19" />
          <path d="M14 24C10 18 8 16 6 14M14 32C10 36 8 38 6 40" stroke="#3a342e" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      )
  }
}

export function AssetThumbnail({ asset }: { asset: CatalogAsset }) {
  if (asset.containerId) {
    return <VesselThumb id={asset.containerId} />
  }
  if (asset.substrateType) {
    return (
      <span
        className="h-7 w-7 rounded-full border border-white/15 shadow-inner"
        style={{ backgroundColor: asset.swatchColor ?? '#555' }}
      />
    )
  }
  if (asset.modelType) {
    return <BotanicalThumb type={asset.modelType} />
  }
  return null
}
