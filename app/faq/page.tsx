import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { faqGruppen, alleFragen } from '@/lib/faq'
import FaqListe from '@/components/ui/FaqListe'
import { leistungen } from '@/lib/leistungen'
import { url } from '@/lib/site'
import Abschluss from '@/components/bausteine/Abschluss'
import SeitenKopf from '@/components/bausteine/SeitenKopf'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { brotkrumenSchema, faqSchema } from '@/lib/schema'
import JsonLd from '@/components/ui/JsonLd'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'

export const metadata: Metadata = {
  title: 'Häufige Fragen zu Website, Preisen und Ablauf | Insyte',
  description:
    'Was kostet eine Website, wie lange dauert sie, wie läuft die Zusammenarbeit? Antworten auf die Fragen, die uns am häufigsten gestellt werden.',
  alternates: { canonical: url('/faq') },
  openGraph: {
    title: 'Häufige Fragen zu Website, Preisen und Ablauf | Insyte',
    description:
      'Was kostet eine Website, wie lange dauert sie, wie läuft die Zusammenarbeit?',
    url: url('/faq'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function FaqPage() {
  const breadcrumbSchema = brotkrumenSchema([
    { name: 'Häufige Fragen', pfad: '/faq' },
  ])

  /* Alle acht Fragen in einem Schema. Sie stehen sichtbar auf der Seite –
     ausgezeichnete Antworten, die der Besucher nicht sieht, wertet Google
     als Richtlinienverstoss. */
  const fragenSchema = faqSchema(alleFragen())

  return (
    <>
      <Navbar />
      <JsonLd daten={[breadcrumbSchema, fragenSchema]} />

      <main>
        <SeitenKopf
          eyebrow="Häufige Fragen"
          titel="Was uns am häufigsten gefragt wird"
          bild="/startseite/workshop-tafel.jpg"
        />

        {/* Je Gruppe: Titel links und beim Scrollen stehend, Fragen rechts.
            Dasselbe Raster wie die übrigen Seiten. */}
        <div className="bg-sand px-6 py-16 md:py-24">
          {faqGruppen.map((gruppe, i) => (
            <section
              key={gruppe.titel}
              className={`mx-auto grid max-w-seite gap-8 py-12 md:py-16 lg:grid-cols-12 lg:gap-16 ${
                i > 0 ? 'border-t border-leinen' : ''
              }`}
            >
              <div className="lg:col-span-4">
                <div className="lg:sticky lg:top-28">
                  <AbschnittTitel eyebrow={String(i + 1).padStart(2, '0')}>
                    {gruppe.titel}
                  </AbschnittTitel>
                </div>
              </div>
              <div className="lg:col-span-8">
                <FaqListe fragen={gruppe.fragen} ersteOffen={i === 0} />
              </div>
            </section>
          ))}
        </div>

        {/* Weiter in die Tiefe: jede Leistungsseite hat eigene Fragen */}
        <section className="bg-white px-6 py-24 md:py-32">
          <div className="mx-auto grid max-w-seite gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <AbschnittTitel eyebrow="Leistungen">
                Fragen zu einer bestimmten Leistung
              </AbschnittTitel>
              <p className="mt-6 max-w-md text-erde text-lg leading-relaxed">
                Auf jeder Leistungsseite stehen unten die Fragen, die genau dazu
                gestellt werden.
              </p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8 lg:self-end">
              {leistungen.map((leistung) => (
                <li key={leistung.slug}>
                  <Link
                    href={`/leistungen/${leistung.slug}`}
                    className="group flex items-center justify-between rounded-2xl border border-leinen bg-sand px-6 py-5 font-display font-bold text-h4 text-wald transition-colors hover:border-wald/30 hover:text-gruen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
                  >
                    {leistung.name}
                    <ArrowIcon bewegt />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Abschluss
          titel="Deine Frage war nicht dabei?"
          text="Schreib uns, wir melden uns innerhalb von 24 Stunden. Das Erstgespräch kostet nichts."
          button="Frage stellen"
          hintergrund="bg-white"
        />
      </main>
      <Footer />
    </>
  )
}
