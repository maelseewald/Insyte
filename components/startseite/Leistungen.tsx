import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'
import { leistungBySlug, preisText } from '@/lib/leistungen'
import { LEISTUNGSGRUPPEN, guenstigste } from '@/lib/leistungsgruppen'
import Haken from '@/components/ui/Haken'
import BildBadge from '@/components/ui/BildBadge'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'
import Wischliste from '@/components/bausteine/Wischliste'

/**
 * Die drei Kernleistungen als Karten nebeneinander, kompakt genug, dass
 * sie auch auf einem Laptop ganz auf den Bildschirm passen. Darum ohne den
 * längeren Beschreibungstext, der steht auf /leistungen. Titel, Punkte und
 * Einstiegspreis kommen aus lib/leistungsgruppen.ts bzw. lib/leistungen.ts,
 * dieselbe Quelle wie /leistungen.
 */

export default function Leistungen() {
  return (
    <section id="leistungen" className="bg-white px-6 py-24 md:py-32">
      <div className="mx-auto w-full max-w-seite">
        <Einblenden className="mb-12 md:mb-16">
          <AbschnittTitel eyebrow="Leistungen">
            Was wir für dich bauen
          </AbschnittTitel>
        </Einblenden>

        {/* Handy: Karten seitlich durchwischen, Punkte darunter. Eingeblendet
            wird die ganze Liste auf einmal: einzeln eingeblendete Karten
            würden erst beim Wischen ins Bild hochfahren. */}
        <Einblenden>
          <Wischliste raster="md:grid-cols-3" beschriftung="Leistung">
            {LEISTUNGSGRUPPEN.map((g) => {
              const preis = preisText(guenstigste(g.detailSlugs))
              const unterseiten = g.detailSlugs.map((s) => leistungBySlug(s)!)
              return (
                <article key={g.id} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-leinen bg-sand">
                  {/* Höhe an der Bildschirmhöhe ausgerichtet, damit die ganze
                      Karte auch auf einem Laptop auf einen Blick passt. */}
                  <div className="relative h-[clamp(150px,22vh,280px)] overflow-hidden">
                    <Image
                      src={g.bild}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                    />
                    <BildBadge>{preis}</BildBadge>
                  </div>

                  <div className="flex flex-1 flex-col p-6 xl:p-8">
                    <h3 className="font-display font-bold text-h3 text-wald">{g.title}</h3>

                    <ul className="mt-5 flex flex-col gap-2.5">
                      {g.features.map((f) => (
                        <li key={f} className="flex gap-3 text-sm text-erde">
                          <Haken className="mt-0.5" />
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* Links zu den Leistungsseiten, unten bündig */}
                    <div className="mt-auto pt-6">
                      <div className="flex flex-col border-t border-leinen pt-3">
                      {unterseiten.map((l) => (
                        <Link
                          key={l.slug}
                          href={`/leistungen/${l.slug}`}
                          className="group/link flex items-center justify-between py-2 font-medium text-wald transition-colors hover:text-gruen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
                        >
                          {unterseiten.length > 1 ? l.name : `Mehr zu ${l.name}`}
                          <ArrowIcon className="transition-transform duration-200 group-hover/link:translate-x-1 motion-reduce:transform-none" />
                        </Link>
                      ))}
                    </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </Wischliste>
        </Einblenden>
      </div>
    </section>
  )
}
