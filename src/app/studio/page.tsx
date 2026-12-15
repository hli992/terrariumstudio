import type { Metadata } from 'next'
import { StudioLoader } from '@/components/editor/StudioLoader'

export const metadata: Metadata = {
  title: 'Studio — Terrarium Studio',
  description: 'Interactive 3D glass terrarium editor.',
}

export default function StudioPage() {
  return <StudioLoader />
}
