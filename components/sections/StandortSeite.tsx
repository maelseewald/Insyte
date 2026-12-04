import Link from 'next/link'
import StandortKarte from '@/components/ui/StandortKarte'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { type Standort, standortBySlug } from '@/lib/standorte'
import Abschluss from '@/components/bausteine/Abschluss'
import TextAbschnitt, { Fliesstext } from '@/components/bausteine/TextAbschnitt'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { brotkrumenSchema, faqSchema } from '@/lib/schema'
import { projectById } from '@/lib/projects'
import Ablauf from '@/components/bausteine/Ablauf'
import Referenz from '@/components/bausteine/Referenz'
import FaqListe from '@/components/ui/FaqListe'
import JsonLd from '@/components/ui/JsonLd'
import AusDemBlog from '@/components/bausteine/AusDemBlog'
import { artikelNachDatum } from '@/lib/blog'
import GoogleBewertungen from '@/components/ui/GoogleBewertungen'
import SeitenKopf from '@/components/bausteine/SeitenKopf'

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
  const referenz = standort.referenz ? projectById(standort.referenz) : undefined
  const fragen = standort.fragen ?? []

  return (
    <>
      <Navbar />
      <JsonLd daten={fragen.length > 0 ? [breadcrumbSchema, faqSchema(fragen)] : [breadcrumbSchema]} />

      <main>
        {/* Kopf mit Vollbild-Foto wie Leistungsseiten: macht beim Einstieg
            über die Suche Eindruck. Bewertungen direkt sichtbar. */}
        <SeitenKopf
          vollbild
          bild={standort.bild}
          eyebrow={standort.eyebrow}
          titel={standort.h1}
          lead={standort.lead}
        >
          <Link href="/kontakt" className="group hero-btn-primary">
            Projekt starten
            <ArrowIcon bewegt />
          </Link>
          <Link href="/leistungen" className="hero-btn-secondary backdrop-blur-sm">
            Leistungen ansehen
          </Link>
          <div className="basis-full">
            <GoogleBewertungen dunkel />
          </div>
        </SeitenKopf>


        {/* Die Karte steht links unter dem Titel des ersten Abschnitts. */}
        {standort.abschnitte.map((a, i) => (
          <TextAbschnitt
            key={a.titel}
            nummer={i + 1}
            titel={a.titel}
            hintergrund={i === 0 ? 'bg-white' : 'bg-sand'}
            trennlinie={i > 1}
            seite={
              i === 0 ? (
                <div className={`hidden lg:block ${standort.karte === 'zuerich' ? 'max-w-xs' : 'max-w-sm'}`}>
                  <StandortKarte karte={standort.karte} />
                </div>
              ) : undefined
            }
          >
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

        {/* Ablauf am Beispiel einer Website, wie auf der Startseite. */}
        <Ablauf hintergrund="bg-sand" />

        {referenz && (
          <Referenz projekt={referenz} eyebrow="Referenz" titel="Ein Projekt aus Zürich" hintergrund="bg-white" />
        )}

        {/* Verweist auf die Leistungen, statt sie hier zu wiederholen.
            Die Seite soll schlank bleiben; die Preise stehen ohnehin dort. */}
        <TextAbschnitt eyebrow="Leistungen" titel="Was wir machen" hintergrund={referenz ? 'bg-sand' : 'bg-white'} trennlinie={false}>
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

        {/* Fragen nur zu dieser Seite, sichtbar passend zum FAQPage-Schema. */}
        {fragen.length > 0 && (
          <TextAbschnitt
            eyebrow="Fragen"
            titel="Häufige Fragen"
            hintergrund="bg-white"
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
            <FaqListe fragen={fragen} ersteOffen />
          </TextAbschnitt>
        )}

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

        <AusDemBlog
          artikel={artikelNachDatum.filter((a) => standort.artikel.includes(a.slug))}
          titel="Ratgeber für KMU"
          hintergrund="bg-white"
        />

        <Abschluss
          titel="Reden wir über dein Vorhaben"
          text="Schreib uns kurz, worum es geht. Wir melden uns innerhalb von 24 Stunden, und das Erstgespräch kostet nichts."
        />
      </main>
      <Footer />
    </>
  )
}
