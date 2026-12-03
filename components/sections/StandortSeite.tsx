import Link from 'next/link'
import StandortKarte from '@/components/ui/StandortKarte'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { type Standort, standortBySlug } from '@/lib/standorte'
import { leistungen } from '@/lib/leistungen'
import { url, SITE_URL } from '@/lib/site'
import Abschluss from '@/components/bausteine/Abschluss'
import TextAbschnitt, { Fliesstext } from '@/components/bausteine/TextAbschnitt'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { brotkrumenSchema } from '@/lib/schema'
import JsonLd from '@/components/ui/JsonLd'

/**
 * Darstellung der Landingpages aus `lib/standorte.ts`.
 *
 * Bewusst kein dynamisches Segment auf oberster Ebene: Ein `app/[slug]`
 * würde jede unbekannte Adresse abfangen, bevor die 404-Seite greift. Die
 * drei Seiten haben darum je einen eigenen Ordner, der nur diese Komponente
 * mit seinem Datensatz aufruft.
 */
export default function StandortSeite({ standort }: { standort: Standort }) {
  const pfad = `/${standort.slug}`
  const verwandt = standort.verwandt
    .map((s) => standortBySlug(s))
    .filter((s): s is Standort => Boolean(s))

  const breadcrumbSchema = brotkrumenSchema([
    { name: standort.eyebrow, pfad: pfad },
  ])

  /* Der Angebotskatalog fasst zusammen, was es hier gibt, und verbindet die
     Landingpage mit den Leistungen. Ohne ihn steht die Seite im Datenmodell
     allein da, obwohl sie dasselbe Angebot beschreibt. */
  const katalogSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${SITE_URL}/#organization`,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Leistungen',
      itemListElement: leistungen.map((l) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          name: l.name,
          url: url(`/leistungen/${l.slug}`),
        },
        ...(l.preisAb !== null
          ? {
              priceSpecification: {
                '@type': 'PriceSpecification',
                minPrice: l.preisAb,
                priceCurrency: 'CHF',
              },
            }
          : {}),
      })),
    },
  }

  return (
    <>
      <Navbar />
      <JsonLd daten={[breadcrumbSchema, katalogSchema]} />

      <main>
        {/* Kopf: Text links, rechts die Karte als Platte mit Tiefe. Grün
            steht nur auf dem Button. */}
        <section className="overflow-hidden bg-sand px-6 pb-20 pt-32 md:pb-28 md:pt-40">
          <div className="mx-auto grid max-w-seite items-center gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="label-mono label-mono-gross text-gruen mb-5">{standort.eyebrow}</p>
              <h1 className="font-display font-bold text-h1-seite text-wald text-balance mb-7">
                {standort.h1}
              </h1>
              <p className="text-erde text-lg leading-relaxed max-w-xl">
                {standort.lead}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/kontakt" className="btn-primary">
                  Projekt starten
                </Link>
                <Link
                  href="/leistungen"
                  className="py-2 text-sm font-medium text-wald underline-offset-4 hover:underline"
                >
                  Leistungen ansehen
                </Link>
              </div>
            </div>
            <div
              className={`mx-auto w-full lg:col-span-6 lg:col-start-7 ${
                standort.karte === 'zuerich' ? 'max-w-sm lg:max-w-md' : 'max-w-xl'
              }`}
            >
              <StandortKarte karte={standort.karte} />
            </div>
          </div>
        </section>

        {standort.abschnitte.map((a, i) => (
          <TextAbschnitt key={a.titel} nummer={i + 1} titel={a.titel}>
            <Fliesstext einstieg={i === 0}>
              {a.text.map((absatz, j) => (
                <p key={j}>{absatz}</p>
              ))}
            </Fliesstext>
          </TextAbschnitt>
        ))}

        {/* Branchen: deckt Suchanfragen ab, die Leistung und Zielgruppe
            verbinden, ohne dass es je eine eigene Seite dafür braucht. */}
        <TextAbschnitt eyebrow="Branchen" titel={standort.branchenTitel} hintergrund="bg-white" trennlinie={false}>
          <div className="grid gap-4 sm:grid-cols-2">
            {standort.branchen.map((b) => (
              <div key={b.titel} className="rounded-2xl border border-leinen bg-sand p-6 md:p-7">
                <h3 className="font-display font-bold text-h4 text-wald">{b.titel}</h3>
                <p className="mt-2 text-erde leading-relaxed">{b.text}</p>
              </div>
            ))}
          </div>
        </TextAbschnitt>

        {/* Verweist auf die Leistungen, statt sie hier zu wiederholen.
            Die Seite soll schlank bleiben; die Preise stehen ohnehin dort. */}
        <TextAbschnitt eyebrow="Leistungen" titel="Was wir machen" trennlinie={false}>
          <Fliesstext>
            <p>
              Websites, Web-Apps und individuelle Software, dazu
              Suchmaschinenoptimierung sowie Hosting und Wartung. Was jeweils
              enthalten ist und was es kostet, steht bei den Leistungen.
            </p>
          </Fliesstext>
          <Link href="/leistungen" className="group btn-primary gap-2 mt-8">
            Alle Leistungen ansehen
            <ArrowIcon bewegt />
          </Link>
        </TextAbschnitt>

        {verwandt.length > 0 && (
          <TextAbschnitt eyebrow="Weiterlesen" titel="Auch interessant" klein>
            <ul className="grid gap-3 sm:grid-cols-2">
              {verwandt.map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/${s.slug}`}
                    className="group flex h-full items-center justify-between gap-4 rounded-2xl border border-leinen bg-white px-6 py-5 font-medium text-wald transition-colors hover:border-wald/30 hover:text-gruen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
                  >
                    {s.h1}
                    <ArrowIcon bewegt className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          </TextAbschnitt>
        )}

        <Abschluss
          titel="Reden wir über dein Vorhaben"
          text="Schreib uns kurz, worum es geht. Wir melden uns innerhalb von 24 Stunden, und das Erstgespräch kostet nichts."
          hintergrund="bg-sand"
        />
      </main>
      <Footer />
    </>
  )
}
