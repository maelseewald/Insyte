import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import Einblenden from '@/components/bausteine/Einblenden'
import Haken from '@/components/ui/Haken'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'
import SeoCheckFormular from '@/components/sections/seo-check/SeoCheckFormular'

export const metadata: Metadata = {
  title: 'SEO-Check: Website kostenlos prüfen | Insyte',
  description:
    'Kostenloser SEO-Check für deine Website: Wir prüfen Titel, Technik, Vorschau und Ladezeit und schicken dir den Bericht per E-Mail.',
  alternates: { canonical: url('/seo-check') },
  openGraph: {
    title: 'SEO-Check: Website kostenlos prüfen',
    description: 'Kostenloser SEO-Check von Insyte, Bericht per E-Mail in 1 bis 2 Arbeitstagen.',
    url: url('/seo-check'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

const GEPRUEFT = [
  'Titel, Beschreibung und Überschrift',
  'Verschlüsselung und Lesbarkeit auf dem Handy',
  'Indexierung, Sitemap und robots.txt',
  'Strukturierte Daten und Vorschau beim Teilen',
  'Bildbeschreibungen und Ladezeit',
]

export default function SeoCheckPage() {
  return (
    <>
      <Navbar />
      <JsonLd daten={[brotkrumenSchema([{ name: 'SEO-Check', pfad: '/seo-check' }])]} />
      <main>
        <SeitenTitel
          eyebrow="Kostenlos"
          titel="SEO-Check für deine Website"
          lead="Gib deine Adresse ein und sieh gleich, wie gut deine Seite technisch für Google aufgestellt ist. Den ganzen Bericht schicken wir dir per E-Mail."
          hintergrund="bg-sand"
        />

        <section className="bg-sand px-6 pt-12 pb-20 md:pt-16 md:pb-28">
          <div className="mx-auto grid max-w-seite gap-10 lg:grid-cols-12 lg:gap-16">
            <Einblenden className="lg:col-span-5">
              <p className="label-mono text-gruen mb-5">Was wir prüfen</p>
              <ul className="space-y-3.5 text-wald">
                {GEPRUEFT.map((punkt) => (
                  <li key={punkt} className="flex items-start gap-3">
                    <Haken className="mt-1" />
                    <span>{punkt}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-8 max-w-md text-erde leading-relaxed">
                Wir schauen nur die Startseite und die öffentlichen Dateien an,
                die jede Suchmaschine auch sieht. Der Check kostet nichts und
                verpflichtet zu nichts.
              </p>
            </Einblenden>

            <Einblenden verzoegerung={0.08} className="lg:col-span-7">
              <SeoCheckFormular />
            </Einblenden>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
