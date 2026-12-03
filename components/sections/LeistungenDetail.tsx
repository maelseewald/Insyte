import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import Abschluss from '@/components/bausteine/Abschluss'
import { leistungBySlug, preisText } from '@/lib/leistungen'
import { LEISTUNGSGRUPPEN, guenstigste } from '@/lib/leistungsgruppen'
import Haken from '@/components/ui/Haken'
import BildBadge from '@/components/ui/BildBadge'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'

/**
 * Seite /leistungen im Stil der Startseite: schlichter Titel, dann die drei
 * Kernleistungen als grosse Zeilen mit Foto, abwechselnd links und rechts,
 * zum Schluss das Bildbanner.
 */
export default function LeistungenDetail() {
  return (
    <>
      <SeitenTitel
        eyebrow="Was wir anbieten"
        titel="Websites, Software und Betreuung, alles aus einer Hand."
      />

      <section className="bg-white px-6 pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="mx-auto flex w-full max-w-seite flex-col gap-20 md:gap-28">
          {LEISTUNGSGRUPPEN.map((g, i) => {
            const preis = preisText(guenstigste(g.detailSlugs))
            const unterseiten = g.detailSlugs.map((s) => leistungBySlug(s)!)
            const bildRechts = i % 2 === 1
            return (
              <article
                key={g.id}
                id={g.id}
                className="grid scroll-mt-28 gap-10 lg:grid-cols-12 lg:items-center lg:gap-16"
              >
                <Einblenden className={`lg:col-span-6 ${bildRechts ? 'lg:order-2' : ''}`}>
                  <div className="relative aspect-[4/3] max-h-[620px] w-full overflow-hidden rounded-2xl">
                    <Image
                      src={g.bild}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 50vw, 100vw"
                      className="object-cover"
                    />
                    <BildBadge>{preis}</BildBadge>
                  </div>
                </Einblenden>

                <Einblenden verzoegerung={0.08} className={`lg:col-span-6 ${bildRechts ? 'lg:order-1' : ''}`}>
                  <AbschnittTitel eyebrow={String(i + 1).padStart(2, '0')}>
                    {g.title}
                  </AbschnittTitel>
                  <p className="mt-6 max-w-xl text-erde text-lg leading-relaxed">{g.description}</p>

                  <p className="label-mono text-erde/70 mt-10 mb-4">Das ist dabei</p>
                  <ul className="flex flex-col gap-3">
                    {g.features.map((f) => (
                      <li key={f} className="flex gap-3 text-erde">
                        <Haken className="mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-10 flex flex-wrap gap-3">
                    {unterseiten.map((l, j) => (
                      <Link
                        key={l.slug}
                        href={`/leistungen/${l.slug}`}
                        className={`group gap-2 ${j === 0 ? 'btn-primary' : 'btn-secondary'}`}
                      >
                        {unterseiten.length > 1 ? l.name : `Mehr zu ${l.name}`}
                        <ArrowIcon bewegt />
                      </Link>
                    ))}
                  </div>
                </Einblenden>
              </article>
            )
          })}
        </div>
      </section>

      <Abschluss
        titel="Klingt nach dem, was du suchst?"
        text="Erzähl uns von deinem Vorhaben, wir melden uns innerhalb von 24 Stunden."
      />
    </>
  )
}
