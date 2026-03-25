import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getArchetypeBySlug } from '@/lib/archetypes'
import GatePage from '@/components/gate/GatePage'

interface Props {
  params: Promise<{ archetype: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { archetype } = await params
  const data = getArchetypeBySlug(archetype)
  if (!data) return {}
  return {
    title: `${data.gateHeadline.slice(0, 60)}.... Founder Ascension`,
    robots: { index: false, follow: false },
  }
}

export default async function GatePageRoute({ params }: Props) {
  const { archetype } = await params
  const data = getArchetypeBySlug(archetype)
  if (!data) notFound()
  return <GatePage archetype={data} />
}
