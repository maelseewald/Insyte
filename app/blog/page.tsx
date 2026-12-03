import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { url } from '@/lib/site'
import { artikelNachDatum, datumLang, lesezeit } from '@/lib/blog'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Abschluss from '@/components/bausteine/Abschluss'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import BildBadge from '@/components/ui/BildBadge'

export const metadata: Metadata = {
  title: 'Blog: Webdesign, SEO und Software für KMUs | Insyte',
  description:
    'Artikel von Insyte aus Zürich über Websites, Suchmaschinen und Software für kleine und mittlere Unternehmen.',
  alternates: { canonical: url('/blog') },
  openGraph: {
    title: 'Blog von Insyte',
    description:
      'Artikel über Websites, Suchmaschinen und Software für KMUs.',
    url: url('/blog'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

export default function BlogPage() {
  const anzahl = artikelNachDatum.length

  return (
    <>
      <Navbar />
      <main>
        <SeitenTitel
          eyebrow={anzahl > 0 ? `Blog · ${String(anzahl).padStart(2, '0')} Artikel` : 'Blog'}
          titel="Was wir bei der Arbeit lernen."
          hintergrund="bg-sand"
        />

        <section className="bg-sand px-6 pt-16 pb-24 md:pt-24 md:pb-32">
          <div className="mx-auto max-w-seite">
            {anzahl === 0 ? (
              <div className="rounded-xl border border-dashed border-leinen bg-white/60 px-8 py-16 text-center md:py-24">
                <p className="label-mono text-gruen">Bald hier</p>
                <p className="mx-auto mt-4 max-w-md font-display font-bold text-h3 text-wald text-balance">
                  Die ersten Artikel sind in Arbeit.
                </p>
                <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-erde">
                  Bis dahin findest du in den Projekten, woran wir gerade
                  arbeiten.
                </p>
                <Link
                  href="/projekte"
                  className="group mt-8 inline-flex items-center gap-2 font-display font-bold text-gruen"
                >
                  Zu den Projekten
                  <ArrowIcon bewegt />
                </Link>
              </div>
            ) : (
              /* Raster: auf dem Laptop drei, auf grossen Bildschirmen vier
                 Artikel pro Reihe. Alle Karten gleich hoch, Bild oben. */
              <ol className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 min-[1800px]:grid-cols-4">
                {artikelNachDatum.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`/blog/${a.slug}`}
                      className="group flex h-full flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-4 focus-visible:ring-offset-sand rounded-2xl"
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
                      <h2 className="mt-3 font-display font-bold text-h3 text-wald text-balance transition-colors group-hover:text-gruen">
                        {a.titel}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-base leading-relaxed text-erde">
                        {a.vorspann}
                      </p>
                      <span className="mt-auto inline-flex items-center gap-2 pt-6 font-medium text-wald transition-colors group-hover:text-gruen">
                        Weiterlesen
                        <ArrowIcon bewegt />
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        <Abschluss
          titel="Lieber direkt reden?"
          text="Schreib uns, und wir schauen gemeinsam, was für dein Projekt passt."
          hintergrund="bg-sand"
        />
      </main>
      <Footer />
    </>
  )
}
