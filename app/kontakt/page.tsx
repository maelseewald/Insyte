import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import Kontakt from '@/components/sections/Kontakt'
import FaqListe from '@/components/ui/FaqListe'
import { faqGruppen } from '@/lib/faq'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Kontakt zum Webentwickler in Zürich | Insyte',
  description:
    'Projekt starten: Schreib uns, wir melden uns innerhalb von 24 Stunden. Ein fester Ansprechpartner, kein Callcenter. Das Erstgespräch kostet nichts.',
  alternates: { canonical: url('/kontakt') },
  openGraph: {
    title: 'Kontakt zu Insyte',
    description:
      'Projekt starten mit Insyte, Antwort innerhalb von 24 Stunden.',
    url: url('/kontakt'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function KontaktPage() {
  return (
    <>
      <Navbar />
      <JsonLd daten={[brotkrumenSchema([{ name: 'Kontakt', pfad: '/kontakt' }])]} />
      <main>
        <Kontakt />

        {/* Die Fragen, die vor dem ersten Gespräch am häufigsten kommen:
            Preis/Dauer und Zusammenarbeit. Der Rest steht auf /faq. */}
        <section className="bg-sand px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-seite gap-10 lg:grid-cols-[5fr_7fr] lg:gap-20">
            <div>
              <p className="label-mono text-gruen mb-5">Häufige Fragen</p>
              <h2 className="font-display font-bold text-h2 text-wald text-balance">
                Was vor dem ersten Gespräch oft gefragt wird
              </h2>
              <p className="mt-5 max-w-md text-erde text-base leading-relaxed">
                Preis, Dauer, Ablauf: hier schon einmal beantwortet. Wenn deine
                Frage nicht dabei ist, schreib sie einfach oben ins Formular.
              </p>
              <Link
                href="/faq"
                className="group mt-7 inline-flex items-center gap-2 text-sm font-medium text-gruen"
              >
                Alle Fragen ansehen
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
            <FaqListe
              fragen={faqGruppen
                .filter((g) => g.titel === 'Preis und Dauer' || g.titel === 'Zusammenarbeit')
                .flatMap((g) => g.fragen)}
              ueberschriftEbene="h3"
              ersteOffen
            />
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
