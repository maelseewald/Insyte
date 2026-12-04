import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ProjekteSeite from '@/components/sections/ProjekteSeite'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Referenzen: Website-Projekte von Insyte',
  description:
    'Was Insyte bisher umgesetzt hat, zum Beispiel die zweisprachige Vereinswebsite von US Avellino Zurigo aus Zürich-Altstetten.',
  alternates: { canonical: url('/projekte') },
  openGraph: {
    title: 'Projekte von Insyte',
    description:
      'Was Insyte bisher umgesetzt hat, zum Beispiel die Vereinswebsite von US Avellino Zurigo.',
    url: url('/projekte'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function ProjektePage() {
  return (
    <>
      <Navbar />
      <JsonLd daten={[brotkrumenSchema([{ name: 'Projekte', pfad: '/projekte' }])]} />
      <main>
        <ProjekteSeite />
      </main>
      <Footer />
    </>
  )
}
