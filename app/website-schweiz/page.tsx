import type { Metadata } from 'next'
import StandortSeite from '@/components/sections/StandortSeite'
import { standortBySlug } from '@/lib/standorte'
import { url } from '@/lib/site'

const standort = standortBySlug('website-schweiz')!

export const metadata: Metadata = {
  title: standort.metaTitle,
  description: standort.metaDescription,
  alternates: { canonical: url('/website-schweiz') },
  openGraph: {
    title: standort.metaTitle,
    description: standort.metaDescription,
    url: url('/website-schweiz'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function Page() {
  return <StandortSeite standort={standort} />
}
