import type { Metadata } from 'next'
import { PublicTerrariumView } from '@/components/gallery/PublicTerrariumView'

export const metadata: Metadata = {
  title: 'Shared Terrarium — Terrarium Studio',
  description: 'Visit a published miniature ecosystem.',
}

export default async function PublicTerrariumPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <PublicTerrariumView id={id} />
}
