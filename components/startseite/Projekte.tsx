import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'
import { latestProjects } from '@/lib/projects'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'

const [PROJEKT] = latestProjects(1)

/**
 * Das aktuelle Projekt gross: Foto links, Beschreibung und Links rechts.
 * Gebaut für ein einzelnes Projekt; kommen weitere dazu, zeigt die Seite
 * /projekte alle.
 */
export default function Projekte() {
  if (!PROJEKT) return null
  const p = PROJEKT

  return (
    <section id="portfolio" className="bg-sand px-6 py-24 md:py-32">
      <div className="mx-auto w-full max-w-seite">
        <Einblenden className="mb-12 md:mb-16">
          <AbschnittTitel eyebrow="Projekt">
            Was wir gebaut haben
          </AbschnittTitel>
        </Einblenden>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Einblenden className="lg:col-span-7">
            <Link
              href={`/projekte/${p.id}`}
              className="group relative block aspect-[16/10] max-h-[640px] w-full overflow-hidden rounded-2xl bg-nacht focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-4 focus-visible:ring-offset-sand"
            >
              {p.bild && (
                <Image
                  src={p.bild}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-nacht/70 via-transparent to-transparent" aria-hidden="true" />
              <span className="absolute bottom-6 left-6 font-display font-bold text-h2 text-white md:bottom-8 md:left-8">
                {p.name}
              </span>
            </Link>
          </Einblenden>

          <Einblenden verzoegerung={0.1} className="lg:col-span-5">
            <p className="label-mono text-erde/70">
              {p.type} · {p.year}
            </p>
            <h3 className="mt-3 font-display font-bold text-h2 text-wald">{p.name}</h3>
            <p className="mt-5 max-w-xl text-erde text-lg leading-relaxed">{p.description}</p>

            <div className="mt-10 flex flex-wrap gap-3">
              <Link href={`/projekte/${p.id}`} className="group btn-primary gap-2">
                Projekt ansehen
                <ArrowIcon bewegt />
              </Link>
              {p.liveUrl && (
                <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  Website besuchen
                </a>
              )}
            </div>
          </Einblenden>
        </div>
      </div>
    </section>
  )
}
