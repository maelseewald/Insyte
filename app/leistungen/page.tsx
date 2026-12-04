import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import LeistungenDetail from '@/components/sections/LeistungenDetail'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Webdesign, Software & Wartung für KMU in Zürich | Insyte',
  description:
    'Websites, individuelle Softwarelösungen und laufende Wartung für KMU in der Schweiz. Alles aus einer Hand, mit einem festen Ansprechpartner.',
  alternates: { canonical: url('/leistungen') },
  openGraph: {
    title: 'Leistungen bei Insyte',
    description:
      'Websites, individuelle Softwarelösungen und laufende Wartung für KMU in der Schweiz.',
    url: url('/leistungen'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function LeistungenPage() {
  return (
    <>
      <Navbar />
      <JsonLd daten={[brotkrumenSchema([{ name: 'Leistungen', pfad: '/leistungen' }])]} />
      <main>
        <LeistungenDetail />
      </main>
      <Footer />
    </>
  )
}
