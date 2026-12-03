import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import BildBadge from '@/components/ui/BildBadge'
import Einblenden from '@/components/bausteine/Einblenden'
import { leistungen, preisText } from '@/lib/leistungen'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'
import Wischliste from '@/components/bausteine/Wischliste'

/** Die übrigen Leistungen als Bildkarten, am Ende jeder Leistungsseite. */
export default function WeitereLeistungen({ ohne }: { ohne: string }) {
  const andere = leistungen.filter((l) => l.slug !== ohne)
  return (
    <section className="bg-white px-6 py-24 md:py-32">
      <div className="mx-auto w-full max-w-seite">
        <Einblenden className="mb-12 md:mb-16">
          <AbschnittTitel eyebrow="Weitere Leistungen">
            Was wir sonst noch machen
          </AbschnittTitel>
        </Einblenden>
        {/* Handy: seitlich durchwischen, Punkte darunter. */}
        <Einblenden>
          <Wischliste raster="md:grid-cols-2 lg:grid-cols-4" beschriftung="Leistung">
            {andere.map((l) => (
              <Link
                key={l.slug}
                href={`/leistungen/${l.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-leinen bg-sand transition-colors hover:border-wald/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={l.bild}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
                  />
                  <BildBadge>{preisText(l)}</BildBadge>
                </div>
                <div className="flex flex-1 items-center justify-between gap-4 p-6">
                  <span className="font-display font-bold text-h3 text-wald">{l.name}</span>
                  <ArrowIcon bewegt className="shrink-0 text-wald group-hover:text-gruen" />
                </div>
              </Link>
            ))}
          </Wischliste>
        </Einblenden>
      </div>
    </section>
  )
}
