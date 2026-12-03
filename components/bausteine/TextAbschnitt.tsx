import Einblenden from '@/components/bausteine/Einblenden'

/**
 * Textvorlage für alle Inhaltsseiten: links Nummer und Titel, beim Scrollen
 * stehend, rechts der Inhalt. Einmal gestaltet, auf Blog-, Standort-,
 * Leistungs- und Rechtsseiten wiederverwendet.
 *
 * Inhalt, der nur aus Text besteht, kommt in `<Fliesstext>`; dann sehen
 * Absätze, Listen und Zitate überall gleich aus.
 */
export default function TextAbschnitt({
  titel,
  nummer,
  eyebrow,
  children,
  seite,
  id,
  hintergrund = 'bg-sand',
  trennlinie = true,
  klein = false,
}: {
  titel: React.ReactNode
  /** Laufende Nummer, wird zu «01», «02» … */
  nummer?: number
  /** Statt einer Nummer ein kurzes Stichwort über dem Titel. */
  eyebrow?: React.ReactNode
  children: React.ReactNode
  /** Zusatz unter dem Titel in der linken Spalte, etwa eine Grafik. */
  seite?: React.ReactNode
  id?: string
  hintergrund?: string
  /** Linie oben, wenn zwei Abschnitte mit gleicher Fläche aufeinanderfolgen. */
  trennlinie?: boolean
  /** Kleinere Titel, für Seiten mit vielen kurzen Abschnitten. */
  klein?: boolean
}) {
  const ueber = eyebrow ?? (nummer !== undefined ? String(nummer).padStart(2, '0') : null)

  return (
    <section id={id} className={`${hintergrund} scroll-mt-24 px-6`}>
      <div
        className={`mx-auto grid max-w-seite gap-8 lg:grid-cols-12 lg:gap-16 ${
          klein ? 'py-12 md:py-16' : 'py-20 md:py-28'
        } ${trennlinie ? 'border-t border-leinen' : ''}`}
      >
        {/* Ab 1800px bekommt der Titel mehr Platz, damit rechts neben dem
            Text nicht die halbe Breite leer bleibt. */}
        <div className="lg:col-span-4 min-[1800px]:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Einblenden>
              {ueber && <p className="label-mono label-mono-gross text-gruen mb-4">{ueber}</p>}
              <h2
                className={`font-display font-bold text-wald text-balance ${
                  klein ? 'text-h2-text' : 'text-h1-text'
                }`}
              >
                {titel}
              </h2>
            </Einblenden>
            {seite && <div className="mt-10">{seite}</div>}
          </div>
        </div>
        <Einblenden verzoegerung={0.06} className="lg:col-span-8 min-[1800px]:col-span-7">
          {children}
        </Einblenden>
      </div>
    </section>
  )
}

/** Fliesstext in der gemeinsamen Gestaltung (`.fliesstext` in globals.css). */
export function Fliesstext({
  children,
  einstieg = false,
  className = '',
}: {
  children: React.ReactNode
  /** Erster Absatz grösser, als Einstieg in den Abschnitt. */
  einstieg?: boolean
  className?: string
}) {
  return (
    <div className={`fliesstext ${einstieg ? 'mit-einstieg' : ''} ${className}`}>{children}</div>
  )
}
