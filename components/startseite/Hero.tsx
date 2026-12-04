import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { heroReveal } from '@/lib/motion'

/**
 * Homepage-Hero: Bildcollage über den ganzen Bildschirm, Titel mittig in
 * Weiss darüber, Untertitel und Buttons am unteren Rand.
 *
 * Fotos: eigene Aufnahmen und Unsplash (Unsplash-Lizenz).
 */
const BILDER = [
  // Grosses Feld links, über beide Reihen
  { src: '/startseite/tafel-skizze.jpg', klasse: 'col-span-2 row-span-2 md:col-span-3' },
  // Oben rechts, breit
  { src: '/startseite/zuerich.jpg', klasse: 'col-span-2 md:col-span-3' },
  // Unten rechts, ein kleines und ein breiteres
  { src: '/startseite/architektur.jpg', klasse: 'hidden md:block' },
  { src: '/startseite/besprechungsraum.jpg', klasse: 'hidden md:block md:col-span-2' },
]

export default function Hero() {
  return (
    <section
      id="hero"
      data-nav-dunkel
      /* Handy: mindestens bildschirmhoch, wächst aber mit dem Inhalt, statt
         Text und Buttons unten abzuschneiden. Ab md genau bildschirmhoch. */
      className="relative flex min-h-svh flex-col overflow-hidden bg-nacht md:h-svh md:min-h-[640px]"
    >
      {/* Collage, randlos mit schmalen Fugen */}
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-[2fr_1fr] gap-1.5 md:grid-cols-6 md:grid-rows-2" aria-hidden="true">
        {BILDER.map((b, i) => (
          <div key={b.src} className={`relative overflow-hidden ${b.klasse}`}>
            <Image
              src={b.src}
              alt=""
              fill
              // Nur das grosse Bild: ein zweites priorisiertes Bild konkurriert
              // auf dem Handy mit dem LCP-Bild um Bandbreite.
              priority={i === 0}
              // Handy: Das grosse Bild füllt den ganzen hohen Bildschirm und wird
              // dafür seitlich beschnitten, dargestellt also rund dreimal so
              // breit wie der Bildschirm. Mit 100vw lud der Browser eine zu
              // kleine Fassung, und das Foto wirkte unscharf.
              sizes={i === 0 ? '(min-width: 768px) 50vw, 200vw' : '(min-width: 768px) 25vw, 50vw'}
              // Qualität 60 statt 75: auf dem Handy rund ein Drittel leichter,
              // unter der dunklen Überlagerung nicht sichtbar.
              quality={60}
              className="hero-zoom object-cover"
              style={{ animationDelay: `${i * 0.08}s` }}
            />
          </div>
        ))}
      </div>

      {/* Abdunkelung für die Lesbarkeit: gleichmässig, dazu in der Mitte
          hinter dem Titel und unten hinter dem Untertitel etwas stärker. */}
      <div className="absolute inset-0 bg-nacht/45" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_50%_50%,rgba(12,20,17,0.55),transparent)]" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-nacht/90 to-transparent" aria-hidden="true" />
      {/* Oberer Rand: hält die weisse Navigation über hellen Fotos lesbar */}
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-nacht/60 to-transparent" aria-hidden="true" />

      {/* Text: Titel mittig, Untertitel und Buttons unten */}
      <div className="relative flex flex-1 flex-col px-6 pt-24 pb-8 md:pt-28 md:pb-14">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="hero-in label-mono label-mono-gross text-salbei mb-4 md:mb-6" style={heroReveal(0.1)}>
            Webagentur aus Zürich
          </p>
          <h1
            className="hero-in max-w-[14ch] font-display font-bold text-h1-hero text-white text-balance"
            style={heroReveal(0.16)}
          >
            Erwecke deine Idee <span className="text-salbei">zum Leben</span>
          </h1>
        </div>

        <div
          className="hero-in mx-auto flex w-full max-w-seite flex-col gap-5 border-t border-white/15 pt-6 md:flex-row md:items-center md:justify-between md:gap-6 md:pt-8"
          style={heroReveal(0.24)}
        >
          <p className="max-w-xl text-sand/85 text-base leading-relaxed md:text-lg">
            Wir entwickeln moderne Websites und individuelle Softwarelösungen
            für KMU, Vereine und Unternehmen. Persönlich begleitet, von der
            ersten Idee bis zum Livegang.
          </p>
          {/* Handy: beide Buttons nebeneinander und gleich breit, sofern sie
              Platz haben, sonst untereinander. */}
          <div className="flex flex-wrap gap-3">
            <Link href="/kontakt" className="group hero-btn-primary flex-1 justify-center whitespace-nowrap px-5 sm:flex-none sm:px-7">
              Projekt starten
              <ArrowIcon bewegt />
            </Link>
            <Link href="/projekte" className="hero-btn-secondary flex-1 justify-center whitespace-nowrap px-5 backdrop-blur-sm sm:flex-none sm:px-7">
              Unsere Arbeiten
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
