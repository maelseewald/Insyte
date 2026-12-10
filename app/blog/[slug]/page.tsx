import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import {
  artikelBySlug,
  artikelNachDatum,
  artikelSlugs,
  datumLang,
  lesezeit,
  type Block,
  type Text,
} from '@/lib/blog'
import { url, ORGANISATION_ID, PERSON_ID } from '@/lib/site'
import Abschluss from '@/components/bausteine/Abschluss'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { Fliesstext } from '@/components/bausteine/TextAbschnitt'
import { brotkrumenSchema } from '@/lib/schema'
import JsonLd from '@/components/ui/JsonLd'
import AusDemBlog from '@/components/bausteine/AusDemBlog'
import LoesungsKarte from '@/components/bausteine/LoesungsKarte'
import { leistungBySlug } from '@/lib/leistungen'

type Props = { params: { slug: string } }

/* Statisch zur Buildzeit, wie die Projektseiten. Unbekannte Slugs ergeben
   eine 404 statt einer leeren Seite. */
export const dynamicParams = false

export function generateStaticParams() {
  return artikelSlugs().map((slug) => ({ slug }))
}

export function generateMetadata({ params }: Props): Metadata {
  const a = artikelBySlug(params.slug)
  if (!a) return {}
  const pfad = `/blog/${a.slug}`

  return {
    title: `${a.metaTitel ?? a.titel} | Insyte`,
    description: a.vorspann,
    alternates: { canonical: url(pfad) },
    openGraph: {
      title: a.metaTitel ?? a.titel,
      description: a.vorspann,
      url: url(pfad),
      siteName: 'Insyte',
      locale: 'de_CH',
      type: 'article',
      publishedTime: a.datum,
    },
  }
}

/** Text mit eingestreuten Links. Interne Pfade laufen über `Link`. */
function TextAnzeige({ text }: { text: Text }) {
  if (typeof text === 'string') return <>{text}</>
  return (
    <>
      {text.map((teil, i) =>
        typeof teil === 'string' ? (
          teil
        ) : teil.href.startsWith('/') ? (
          <Link key={i} href={teil.href}>
            {teil.text}
          </Link>
        ) : (
          <a key={i} href={teil.href} rel="noopener">
            {teil.text}
          </a>
        )
      )}
    </>
  )
}

/** Schlichte Elemente: die Gestaltung kommt aus `.fliesstext`. */
function BlockAnzeige({ block }: { block: Block }) {
  switch (block.typ) {
    case 'absatz':
      return (
        <p>
          <TextAnzeige text={block.text} />
        </p>
      )
    case 'zwischentitel':
      return <h2>{block.text}</h2>
    case 'liste':
      return (
        <ul>
          {block.punkte.map((punkt) => (
            <li key={punkt}>{punkt}</li>
          ))}
        </ul>
      )
    case 'zitat':
      return <blockquote>{block.text}</blockquote>
  }
}

export default function BlogArtikel({ params }: Props) {
  const a = artikelBySlug(params.slug)
  if (!a) notFound()

  const pfad = `/blog/${a.slug}`
  // Die erste Leistung des Artikels ist die Lösung, die unten verlinkt wird.
  const loesung = leistungBySlug(a.leistungen[0])
  if (!loesung) throw new Error(`Artikel ${a.slug}: unbekannte Leistung ${a.leistungen[0]}`)

  const artikelSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: a.titel,
    description: a.vorspann,
    datePublished: a.datum,
    dateModified: a.datum,
    // Ohne Bild zeigt Google den Artikel nicht als Artikel-Ergebnis mit Foto.
    image: url(a.bild),
    url: url(pfad),
    inLanguage: 'de-CH',
    // Autor ist die Person (Profil auf /team), Herausgeberin die Firma.
    // Name und URL stehen dabei, weil die volle Personenbeschreibung nur
    // auf /team ausgegeben wird.
    author: { '@type': 'Person', '@id': PERSON_ID, name: 'Mael Seewald', url: url('/team') },
    publisher: { '@id': ORGANISATION_ID },
  }

  const breadcrumbSchema = brotkrumenSchema([
    { name: 'Blog', pfad: '/blog' },
    { name: a.titel, pfad: pfad },
  ])

  return (
    <>
      <Navbar />
      <JsonLd daten={[artikelSchema, breadcrumbSchema]} />
      <main>
        {/* Zentrierte Lesespalte, etwas breiter als die übrige Fliesstext-
            Vorlage. Titel, Angaben und Text stehen auf denselben Kanten. */}
        <article className="bg-sand px-6 pt-32 pb-24 md:pt-40 md:pb-32">
          <div className="artikel-spalte">
            <header>
              <nav aria-label="Brotkrumen" className="label-mono label-mono-gross text-gruen mb-5">
                <Link href="/blog" className="transition-colors hover:text-wald">
                  Blog
                </Link>
                <span className="mx-2 text-erde/50">/</span>
                <span>{a.thema}</span>
              </nav>
              <h1 className="font-display font-bold text-h1-text text-wald text-balance">
                {a.titel}
              </h1>
              <p className="label-mono mt-8 flex flex-wrap gap-x-3 border-y border-leinen py-4 text-erde/80">
                <time dateTime={a.datum}>{datumLang(a.datum)}</time>
                <span aria-hidden="true">·</span>
                <span>{lesezeit(a)} Min. Lesezeit</span>
              </p>
            </header>

            <Fliesstext einstieg className="mt-12">
              {a.inhalt.map((block, i) => (
                <BlockAnzeige key={i} block={block} />
              ))}
            </Fliesstext>

            <LoesungsKarte leistung={loesung} />

            <Link href="/blog" className="group btn-secondary gap-2 mt-16">
              <ArrowIcon zurueck />
              Alle Artikel
            </Link>
          </div>
        </article>

        <AusDemBlog
          artikel={artikelNachDatum.filter((x) => x.slug !== a.slug)}
          titel="Weitere Artikel"
          hintergrund="bg-white"
        />

        <Abschluss
          titel={a.abschluss?.titel ?? 'Fragen zu deinem Projekt?'}
          text={a.abschluss?.text ?? 'Schreib uns, und wir schauen gemeinsam, was möglich ist.'}
          button={a.abschluss?.button}
          hintergrund={artikelNachDatum.length > 1 ? 'bg-white' : 'bg-sand'}
        />
      </main>
      <Footer />
    </>
  )
}
