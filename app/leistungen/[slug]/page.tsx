import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SeitenKopf from '@/components/bausteine/SeitenKopf'
import TextAbschnitt, { Fliesstext } from '@/components/bausteine/TextAbschnitt'
import Ablauf from '@/components/bausteine/Ablauf'
import Abschluss from '@/components/bausteine/Abschluss'
import LeistungUmfang from '@/components/sections/leistung/LeistungUmfang'
import WeitereLeistungen from '@/components/sections/leistung/WeitereLeistungen'
import ArrowIcon from '@/components/ui/ArrowIcon'
import FaqListe from '@/components/ui/FaqListe'
import JsonLd from '@/components/ui/JsonLd'
import { ProblemGrafik } from '@/components/ui/LeistungGrafiken'
import { leistungBySlug, leistungSlugs, ctaText } from '@/lib/leistungen'
import { artikelZuLeistung } from '@/lib/blog'
import { brotkrumenSchema, faqSchema, preisSpezifikation } from '@/lib/schema'
import { url, SITE_URL } from '@/lib/site'
import AusDemBlog from '@/components/bausteine/AusDemBlog'
import GoogleBewertungen from '@/components/ui/GoogleBewertungen'

type Props = { params: { slug: string } }

export function generateStaticParams() {
  return leistungSlugs().map((slug) => ({ slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const leistung = leistungBySlug(params.slug)
  if (!leistung) return {}

  const pfad = `/leistungen/${leistung.slug}`

  return {
    title: leistung.metaTitle,
    description: leistung.metaDescription,
    alternates: { canonical: url(pfad) },
    openGraph: {
      title: leistung.metaTitle,
      description: leistung.metaDescription,
      url: url(pfad),
      siteName: 'Insyte',
      locale: 'de_CH',
      type: 'website',
    },
  }
}

export default function LeistungPage({ params }: Props) {
  const leistung = leistungBySlug(params.slug)
  if (!leistung) notFound()

  const pfad = `/leistungen/${leistung.slug}`

  const breadcrumbSchema = brotkrumenSchema([
    { name: 'Leistungen', pfad: '/leistungen' },
    { name: leistung.name, pfad: pfad },
  ])

  /* `Service` mit Preis und Anbieter. `priceSpecification` statt `price`,
     weil es ein Ab-Preis ist und kein Festbetrag. */
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: leistung.name,
    description: leistung.metaDescription,
    url: url(pfad),
    serviceType: leistung.name,
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: { '@type': 'Country', name: 'Schweiz' },
    // Ab-Preis, bei Wartung als Monatspreis; ohne Einstiegspreis kein
    // `offers` (preisSpezifikation in lib/schema.ts).
    ...(preisSpezifikation(leistung)
      ? { offers: { '@type': 'Offer', priceSpecification: preisSpezifikation(leistung) } }
      : {}),
  }

  /* Die Fragen stehen sichtbar auf der Seite – Voraussetzung dafür, dass
     Google sie als FAQ anerkennt. Ausgezeichnete Antworten, die der Besucher
     nicht sieht, gelten als Verstoss gegen die Richtlinien. */
  const fragenSchema = faqSchema(leistung.faq)

  return (
    <>
      <Navbar />
      <JsonLd daten={[breadcrumbSchema, serviceSchema, fragenSchema]} />

      <main>
        <SeitenKopf
          bild={leistung.bild}
          // Bildschirmhoch wie die Landingpages: Leistungsseiten sind
          // Einstiegsseiten aus der Suche, das Foto soll den ersten Blick füllen.
          vollbild
          eyebrow={
            <nav aria-label="Brotkrumen">
              {/* py-1.5: Trefferfläche über 24 px (WCAG 2.2), Text bleibt klein. */}
              <Link href="/leistungen" className="inline-block py-1.5 -my-1.5 transition-colors hover:text-white">
                Leistungen
              </Link>
              <span className="mx-2 text-salbei/60">/</span>
              <span className="text-white">{leistung.name}</span>
            </nav>
          }
          titel={leistung.h1}
          lead={leistung.lead}
        >
          <Link href="/kontakt" className="group hero-btn-primary">
            {ctaText(leistung)}
            <ArrowIcon bewegt />
          </Link>
          <Link href="#ablauf" className="hero-btn-secondary backdrop-blur-sm">
            So läuft es ab
          </Link>
          <div className="basis-full">
            <GoogleBewertungen dunkel />
          </div>
        </SeitenKopf>

        {/* Ausgangslage. Die Skizze steht links unter dem Titel. */}
        <TextAbschnitt
          eyebrow="Ausgangslage"
          titel="Worum es geht"
          hintergrund="bg-white"
          trennlinie={false}
          seite={
            <div className="hidden max-w-sm lg:block">
              <ProblemGrafik slug={leistung.slug} />
            </div>
          }
        >
          <Fliesstext einstieg>
            {leistung.problem.map((absatz, i) => (
              <p key={i}>{absatz}</p>
            ))}
          </Fliesstext>
        </TextAbschnitt>

        {/* Vorgehen im selben Aufbau wie auf der Startseite. */}
        <Ablauf titel="So läuft es ab" schritte={leistung.vorgehen} hintergrund="bg-sand" />

        <LeistungUmfang leistung={leistung} />

        {/* FAQ: sichtbar, passend zum FAQPage-Schema oben. */}
        <TextAbschnitt
          eyebrow="Fragen"
          titel="Häufige Fragen"
          trennlinie={false}
          seite={
            <Fliesstext>
              <p>
                Allgemeine Fragen zu Preis, Dauer und Ablauf stehen auf der{' '}
                <Link href="/faq">FAQ-Seite</Link>.
              </p>
            </Fliesstext>
          }
        >
          <FaqListe fragen={leistung.faq} ersteOffen />
        </TextAbschnitt>

        <WeitereLeistungen ohne={leistung.slug} />

        <AusDemBlog artikel={artikelZuLeistung(leistung.slug)} />

        <Abschluss
          titel="Passt das zu deinem Vorhaben?"
          text="Schreib uns kurz, worum es geht. Wir melden uns innerhalb von 24 Stunden, und das Erstgespräch kostet nichts."
          hintergrund={artikelZuLeistung(leistung.slug).length > 0 ? 'bg-sand' : 'bg-white'}
        />
      </main>
      <Footer />
    </>
  )
}
