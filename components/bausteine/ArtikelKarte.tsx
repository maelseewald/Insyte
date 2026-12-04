import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import BildBadge from '@/components/ui/BildBadge'
import { datumLang, lesezeit, type Artikel } from '@/lib/blog'

/**
 * Karte eines Blogartikels: Bild mit Thema, Datum, Titel, Vorspann. In der
 * Blogübersicht und unter «Aus dem Blog» auf Leistungs-, Landing- und
 * Artikelseiten. `ueberschrift` passt die Ebene an die Seite an.
 */
export default function ArtikelKarte({
  artikel: a,
  ueberschrift: H = 'h3',
}: {
  artikel: Artikel
  ueberschrift?: 'h2' | 'h3'
}) {
  return (
    <Link
      href={`/blog/${a.slug}`}
      className="group flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-4 focus-visible:ring-offset-sand"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-nacht">
        <Image
          src={a.bild}
          alt=""
          fill
          sizes="(min-width: 1800px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transform-none"
        />
        <BildBadge>{a.thema}</BildBadge>
      </div>
      <p className="label-mono mt-5 flex gap-3 text-erde/70">
        <time dateTime={a.datum}>{datumLang(a.datum)}</time>
        <span aria-hidden="true">·</span>
        <span>{lesezeit(a)} Min.</span>
      </p>
      <H className="mt-3 font-display font-bold text-h3 text-wald text-balance transition-colors group-hover:text-gruen">
        {a.titel}
      </H>
      <p className="mt-3 line-clamp-3 text-base leading-relaxed text-erde">{a.vorspann}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-6 font-medium text-wald transition-colors group-hover:text-gruen">
        Weiterlesen
        <ArrowIcon bewegt />
      </span>
    </Link>
  )
}
