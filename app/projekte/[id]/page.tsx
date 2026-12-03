import type { Metadata } from 'next'
import NachtDeko from '@/components/ui/NachtDeko'
import Image from 'next/image'
import Link from 'next/link'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { notFound } from 'next/navigation'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import { projectById, projectIds, projectsByNewest } from '@/lib/projects'
import { url, SITE_URL } from '@/lib/site'
import Abschluss from '@/components/bausteine/Abschluss'
import { Fliesstext } from '@/components/bausteine/TextAbschnitt'
import { brotkrumenSchema } from '@/lib/schema'
import JsonLd from '@/components/ui/JsonLd'

type Props = { params: { id: string } }

/** Sprungmarke aus einem Kapiteltitel, z. B. «Gebaut fürs Notebook» → «gebaut-fuers-notebook». */
function anker(titel: string): string {
  return titel
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

/* Alle Detailseiten zur Buildzeit erzeugen – sie sind damit statisch und
   sofort crawlbar, ohne Server-Rendering pro Aufruf. */
export function generateStaticParams() {
  return projectIds().map((id) => ({ id }))
}

/**
 * Google schneidet Meta-Descriptions bei etwa 155 Zeichen ab. Hart auf 155 zu
 * kuerzen trennt aber mitten im Wort, im Suchergebnis stand dann ein
 * Satzfragment («Gewonnen wird ueber Koennen, nicht»). Darum bis zur letzten
 * Satzgrenze davor kuerzen, und nur wenn es keine gibt, bis zum letzten
 * Wortende mit Auslassungszeichen.
 */
function kuerzen(text: string, max = 155): string {
  if (text.length <= max) return text

  const ausschnitt = text.slice(0, max)
  const satzende = Math.max(
    ausschnitt.lastIndexOf('. '),
    ausschnitt.lastIndexOf('! '),
    ausschnitt.lastIndexOf('? ')
  )
  // Nur wenn dabei noch genug Text uebrig bleibt, sonst wird die Description
  // unnoetig kurz und sagt weniger, als sie duerfte.
  if (satzende > max * 0.6) return ausschnitt.slice(0, satzende + 1)

  const wortende = ausschnitt.lastIndexOf(' ')
  return ausschnitt.slice(0, wortende).trimEnd() + '\u2026'
}

export function generateMetadata({ params }: Props): Metadata {
  const projekt = projectById(params.id)
  if (!projekt) return {}

  const titel = `${projekt.name}: ${projekt.type} | Insyte`
  const pfad = `/projekte/${projekt.id}`

  return {
    title: titel,
    description: kuerzen(projekt.description),
    alternates: { canonical: url(pfad) },
    openGraph: {
      title: titel,
      description: kuerzen(projekt.description),
      url: url(pfad),
      siteName: 'Insyte',
      locale: 'de_CH',
      type: 'article',
    },
  }
}

export default function ProjektDetail({ params }: Props) {
  const projekt = projectById(params.id)
  if (!projekt) notFound()

  const pfad = `/projekte/${projekt.id}`

  /* Breadcrumb macht den Pfad Start → Projekte → Projekt explizit. Google
     zeigt ihn statt der nackten URL im Suchergebnis an. */
  const breadcrumbSchema = brotkrumenSchema([
    { name: 'Projekte', pfad: '/projekte' },
    { name: projekt.name, pfad: pfad },
  ])

  const projektSchema = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: projekt.name,
    description: projekt.description,
    url: url(pfad),
    dateCreated: projekt.date,
    keywords: projekt.tags.join(', '),
    creator: { '@id': `${SITE_URL}/#organization` },
    ...(projekt.liveUrl ? { sameAs: [projekt.liveUrl] } : {}),
  }

  // Am Seitenende geht es zum nächsten Projekt, nach dem letzten wieder zum
  // ersten. So endet keine Detailseite in einer Sackgasse.
  const position = projectsByNewest.findIndex((p) => p.id === projekt.id)
  const naechstes = projectsByNewest[(position + 1) % projectsByNewest.length]
  const kapitel = projekt.story ?? []

  return (
    <>
      <Navbar />
      <JsonLd daten={[breadcrumbSchema, projektSchema]} />

      <main>
        {/* Kopf im Vollbild: Screenshot über die ganze Fläche, Titel unten
            links auf einem Verlauf, damit er auf jedem Bild lesbar bleibt. */}
        <section
          data-nav-dunkel
          /* Ohne Screenshot gäbe es nur eine leere dunkle Fläche zu sehen,
             darum dann nur zwei Drittel der Höhe. */
          className={`relative flex items-end overflow-hidden bg-nacht px-6 pb-14 pt-32 md:pb-20 ${
            projekt.bild ? 'min-h-svh' : 'min-h-[65svh]'
          }`}
        >
          {projekt.bild ? (
            <Image
              src={projekt.bild}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-bottom"
            />
          ) : (
            <>
              <NachtDeko />
              <div
                className="absolute inset-0 bg-[radial-gradient(rgba(246,243,238,0.07)_1px,transparent_1px)] [background-size:22px_22px]"
                aria-hidden="true"
              />
            </>
          )}
          <div
            className="absolute inset-0 bg-gradient-to-t from-nacht via-nacht/60 to-nacht/10"
            aria-hidden="true"
          />

          <div className="relative mx-auto w-full max-w-seite">
            {/* Sichtbarer Breadcrumb, passend zum Schema oben */}
            <nav aria-label="Brotkrumen" className="label-mono text-sand/60 mb-6">
              <Link href="/projekte" className="hover:text-white transition-colors">
                Projekte
              </Link>
              <span className="mx-2">/</span>
              <span className="text-sand/90">{projekt.name}</span>
            </nav>

            <h1 className="font-display font-bold text-h1 text-white text-balance">
              {projekt.name}
            </h1>
            <p className="label-mono mt-5 text-sand/70">
              {projekt.type} · {projekt.year}
            </p>
          </div>
        </section>

        {/* Einstieg und Kapitel links, mitlaufende Spalte rechts. Die Sektion
            hat bewusst kein `overflow-hidden`, sonst klebt die Spalte nicht. */}
        <section className="bg-sand px-6 py-20 md:py-28">
          <div className="mx-auto grid max-w-seite gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <p className="font-display font-bold text-h3 text-wald text-balance">
                {projekt.description}
              </p>

              {projekt.result && (
                <p className="mt-8 border-l-2 border-gruen pl-5 text-lg leading-relaxed text-erde">
                  {projekt.result}
                </p>
              )}

              {/* Die lange Fassung, nummeriert. Jedes Kapitel hat einen Anker,
                  das Inhaltsverzeichnis rechts springt dorthin. */}
              {kapitel.length > 0 && (
                <div className="mt-20 flex flex-col gap-16 md:mt-24 md:gap-20">
                  {kapitel.map((abschnitt, i) => (
                    <article
                      key={abschnitt.titel}
                      id={anker(abschnitt.titel)}
                      className="scroll-mt-28 border-t border-leinen pt-10"
                    >
                      <p className="label-mono label-mono-gross text-gruen tabular-nums">
                        {String(i + 1).padStart(2, '0')}
                      </p>
                      <h2 className="mt-4 font-display font-bold text-h2 text-wald text-balance">
                        {abschnitt.titel}
                      </h2>
                      <Fliesstext className="mt-6">
                        {abschnitt.text.map((absatz, j) => (
                          <p key={j}>{absatz}</p>
                        ))}
                      </Fliesstext>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 lg:col-start-9">
              <div className="lg:sticky lg:top-28">
                <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-leinen py-6 text-sm">
                  <div>
                    <dt className="label-mono text-erde/80">Jahr</dt>
                    <dd className="mt-1.5 text-wald tabular-nums">{projekt.year}</dd>
                  </div>
                  <div>
                    <dt className="label-mono text-erde/80">Bereich</dt>
                    <dd className="mt-1.5 text-wald">{projekt.category}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="label-mono text-erde/80">Art</dt>
                    <dd className="mt-1.5 text-wald">{projekt.type}</dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="label-mono text-erde/80">Stichworte</dt>
                    <dd className="mt-2 flex flex-wrap gap-2">
                      {projekt.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-salbei px-3 py-1 text-sm text-wald"
                        >
                          {tag}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>

                {(projekt.liveUrl || projekt.repoUrl) && (
                  <div className="mt-6 flex flex-wrap gap-3">
                    {projekt.liveUrl && (
                      <a
                        href={projekt.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                      >
                        Projekt ansehen
                      </a>
                    )}
                    {projekt.repoUrl && (
                      <a
                        href={projekt.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary"
                      >
                        Code auf GitHub
                      </a>
                    )}
                  </div>
                )}

                {kapitel.length > 1 && (
                  <nav aria-label="Inhalt" className="mt-10 hidden lg:block">
                    <p className="label-mono text-erde/80 mb-3">Inhalt</p>
                    <ol className="border-l border-leinen">
                      {kapitel.map((abschnitt, i) => (
                        <li key={abschnitt.titel}>
                          <a
                            href={`#${anker(abschnitt.titel)}`}
                            className="-ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm text-erde transition-colors hover:border-gruen hover:text-wald"
                          >
                            <span className="label-mono pt-0.5 text-erde/60 tabular-nums">
                              {String(i + 1).padStart(2, '0')}
                            </span>
                            {abschnitt.titel}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* Nächstes Projekt als grosse Fläche statt Linkliste: Interne
            Verlinkung, die man auch anklicken will. */}
        {naechstes && naechstes.id !== projekt.id && (
          <section className="bg-sand px-6 pb-20 md:pb-28">
            <Link
              href={`/projekte/${naechstes.id}`}
              className="group relative mx-auto flex min-h-[340px] max-w-seite items-end overflow-hidden rounded-2xl bg-nacht p-8 md:min-h-[420px] md:p-12"
            >
              {naechstes.bild && (
                <Image
                  src={naechstes.bild}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 1280px, 100vw"
                  className="object-cover object-top opacity-35 transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-55"
                />
              )}
              <div
                className="absolute inset-0 bg-gradient-to-t from-nacht via-nacht/75 to-nacht/20"
                aria-hidden="true"
              />
              <div className="relative flex w-full flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="label-mono text-sand/60">Nächstes Projekt</p>
                  <p className="mt-3 font-display font-bold text-h2 text-white">
                    {naechstes.name}
                  </p>
                  <p className="mt-2 text-sand/70">{naechstes.type}</p>
                </div>
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/25 text-white transition-colors group-hover:border-gruen group-hover:bg-gruen">
                  <ArrowIcon className="transition-transform duration-200 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          </section>
        )}

        <Abschluss
          titel="Etwas Ähnliches im Kopf?"
          text="Schreib uns, wir schauen es uns an und melden uns innerhalb von 24 Stunden."
          hintergrund="bg-sand"
        />
      </main>
      <Footer />
    </>
  )
}
