import type { Metadata } from 'next'
import Link from 'next/link'
import { url } from '@/lib/site'
import { artikelNachDatum } from '@/lib/blog'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Abschluss from '@/components/bausteine/Abschluss'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import ArtikelKarte from '@/components/bausteine/ArtikelKarte'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Blog: Websites, SEO und Software für KMU | Insyte',
  description:
    'Artikel aus Zürich über Websites, Suchmaschinen und Software für kleine und mittlere Unternehmen, mit Beispielen aus dem Alltag von KMU.',
  alternates: { canonical: url('/blog') },
  openGraph: {
    title: 'Blog von Insyte',
    description:
      'Artikel über Websites, Suchmaschinen und Software für KMU.',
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
      <JsonLd daten={[brotkrumenSchema([{ name: 'Blog', pfad: '/blog' }])]} />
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
                    <ArtikelKarte artikel={a} ueberschrift="h2" />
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
