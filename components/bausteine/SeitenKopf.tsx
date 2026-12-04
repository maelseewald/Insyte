import Image from 'next/image'
import { heroReveal } from '@/lib/motion'

/**
 * Kopf der Unterseiten im Stil des Homepage-Heros: ein Foto randlos über
 * die ganze Breite, dunkel überlagert, Titel in Weiss unten links,
 * Einleitung und Aktionen unten rechts. Etwas niedriger als der Hero der
 * Startseite, damit der Inhalt darunter schneller sichtbar wird.
 */
export default function SeitenKopf({
  eyebrow,
  titel,
  lead,
  children,
  bild,
  bildPosition = 'object-center',
  vollbild = false,
}: {
  eyebrow: React.ReactNode
  titel: React.ReactNode
  lead?: React.ReactNode
  /** Buttons oder Zusatzangaben unter der Einleitung. */
  children?: React.ReactNode
  bild: string
  bildPosition?: string
  /** Bildschirmhoch wie der Homepage-Hero, für Einstiegsseiten aus der Suche. */
  vollbild?: boolean
}) {
  return (
    <section
      data-nav-dunkel
      /* Mindesthöhe statt fester Höhe: Auf dem Handy wächst der Kopf mit dem
         Inhalt. Eine feste Höhe schob langen Text nach oben unter die
         Navigation, weil der Inhalt unten ausgerichtet ist. */
      className={`relative flex flex-col overflow-hidden bg-nacht ${
        vollbild
          ? 'min-h-svh lg:h-svh lg:min-h-[640px]'
          : 'min-h-[78svh] lg:h-[78svh] lg:min-h-[560px] lg:max-h-[900px]'
      }`}
    >
      <Image
        src={bild}
        alt=""
        fill
        priority
        sizes="100vw"
        // Wie im Hero der Startseite: unter der dunklen Überlagerung ist
        // Qualität 60 nicht von 75 zu unterscheiden, aber deutlich leichter.
        quality={60}
        className={`hero-zoom object-cover ${bildPosition}`}
      />
      <div className="absolute inset-0 bg-nacht/45" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-nacht/95 via-nacht/60 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-nacht/60 to-transparent" aria-hidden="true" />

      <div className="relative flex flex-1 items-end px-6 pt-28 pb-10 md:pb-16">
        <div className="mx-auto grid w-full max-w-seite gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-8">
            <div className="hero-in label-mono label-mono-gross text-salbei mb-5" style={heroReveal(0.08)}>
              {eyebrow}
            </div>
            <h1
              className="hero-in font-display font-bold text-h1-seite text-white text-balance"
              style={heroReveal(0.14)}
            >
              {titel}
            </h1>
          </div>
          {(lead || children) && (
            <div className="hero-in lg:col-span-4 lg:pb-2" style={heroReveal(0.22)}>
              {lead && <div className="max-w-xl text-sand/85 text-base leading-relaxed md:text-lg">{lead}</div>}
              {children && <div className="mt-6 flex flex-wrap gap-3 md:mt-7">{children}</div>}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
