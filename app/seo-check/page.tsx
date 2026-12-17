import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'
import SeoCheck from '@/components/sections/seo-check/SeoCheck'

export const metadata: Metadata = {
  title: 'SEO-Check: Website kostenlos prüfen | Insyte',
  description:
    'Kostenloser SEO-Check für deine Website: Adresse eingeben und live sehen, wie Titel, Technik, Vorschau und Ladezeit dastehen. Ohne Anmeldung.',
  alternates: { canonical: url('/seo-check') },
  openGraph: {
    title: 'SEO-Check: Website kostenlos prüfen',
    description: 'Kostenloser SEO-Check von Insyte: Ergebnis direkt im Browser, ausführliche Analyse auf Wunsch per E-Mail.',
    url: url('/seo-check'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function SeoCheckPage() {
  return (
    <>
      <Navbar />
      <JsonLd daten={[brotkrumenSchema([{ name: 'SEO-Check', pfad: '/seo-check' }])]} />
      <main>
        <SeoCheck />
      </main>
      <Footer />
    </>
  )
}
