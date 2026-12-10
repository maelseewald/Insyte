import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import BildBadge from '@/components/ui/BildBadge'
import Einblenden from '@/components/bausteine/Einblenden'
import { preisText, type Leistung } from '@/lib/leistungen'

/**
 * Die passende Leistung als Karte am Ende eines Blogartikels. Der Artikel
 * beschreibt ein Problem, die Karte zeigt, womit wir es lösen: Wer bis
 * unten liest, ist interessiert und soll nicht erst suchen müssen.
 * Ganze Karte ist ein Link, damit sie auch am Handy gut zu treffen ist.
 */
export default function LoesungsKarte({ leistung }: { leistung: Leistung }) {
  return (
    <Einblenden className="mt-16">
      <Link
        href={`/leistungen/${leistung.slug}`}
        className="group grid overflow-hidden rounded-2xl border border-leinen bg-white transition-colors hover:border-gruen/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen md:grid-cols-[2fr_3fr]"
      >
        <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-full">
          <Image
            src={leistung.bild}
            alt=""
            fill
            sizes="(min-width: 768px) 280px, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
          />
          <BildBadge>{preisText(leistung)}</BildBadge>
        </div>
        <div className="flex flex-col gap-3 p-6 md:p-8">
          <p className="label-mono text-gruen">Die Lösung</p>
          <h2 className="font-display font-bold text-h3 text-wald text-balance">{leistung.h1}</h2>
          <p className="text-erde">{leistung.lead}</p>
          <span className="mt-2 inline-flex items-center gap-2 font-display font-bold text-gruen">
            Mehr zu {leistung.name}
            <ArrowIcon bewegt />
          </span>
        </div>
      </Link>
    </Einblenden>
  )
}
