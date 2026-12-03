import { useId } from 'react'
import { KARTEN } from '@/lib/karten'

/**
 * Karte für den Kopf der Standortseiten: die Schweiz mit dem Kanton Zürich
 * hervorgehoben, oder der Kanton Zürich mit seinen Bezirken. Echte Umrisse
 * aus `lib/karten.ts`.
 *
 * Tiefe ohne Schräge: Die Karte liegt als Platte auf der Fläche. Darunter
 * stehen zwei versetzte Kopien des Umrisses als Kante und als Schatten, davor
 * schwebt die Marke für Höngg mit ihrem Schild. Keine Drehung, keine
 * Perspektive, nur Schichten.
 *
 * Kein Grün: Nichts hier ist antippbar, und Grün heisst «hier tippen».
 */
export default function StandortKarte({ karte }: { karte: 'schweiz' | 'zuerich' }) {
  const k = KARTEN[karte]
  const clipId = useId()
  const [mx, my] = k.marker
  // Versatz der Plattenkante, relativ zur Kartenbreite von 1000.
  const kante = karte === 'schweiz' ? 14 : 18

  const beschriftung =
    karte === 'schweiz'
      ? 'Karte der Schweiz, der Kanton Zürich ist hervorgehoben, Insyte sitzt in Zürich Höngg'
      : 'Karte des Kantons Zürich mit seinen Bezirken, Insyte sitzt in Zürich Höngg'

  return (
    <figure className="relative">
      <svg
        viewBox={`-20 -20 ${k.breite + 40} ${k.hoehe + kante * 2 + 60}`}
        className="h-auto w-full overflow-visible"
        role="img"
        aria-label={beschriftung}
      >
        <defs>
          {/* Seen enden an der Grenze: Der Zürichsee reicht sonst über den
              Kanton hinaus nach Schwyz und St. Gallen. */}
          <clipPath id={clipId}>
            <path d={k.umriss} />
          </clipPath>
        </defs>

        {/* Ebene 1, hinten: weicher Schatten auf der Fläche */}
        <path
          d={k.umriss}
          transform={`translate(0 ${kante * 2.4})`}
          className="fill-wald/10"
          style={{ filter: 'blur(14px)' }}
        />
        {/* Plattenkante */}
        <path d={k.umriss} transform={`translate(0 ${kante})`} className="fill-leinen" />

        {/* Ebene 2: die Karte selbst */}
        <path d={k.umriss} className="fill-white stroke-leinen" strokeWidth={2} strokeLinejoin="round" />
        {k.hervor && <path d={k.hervor} className="fill-salbei" />}
        <path
          d={k.innen}
          className="fill-none stroke-leinen"
          strokeWidth={karte === 'schweiz' ? 1.2 : 1.6}
          strokeLinejoin="round"
        />
        {/* Seen in der Farbe der Fläche: wirken wie ausgestanzt, ohne neue Farbe */}
        <path d={k.seen} clipPath={`url(#${clipId})`} className="fill-sand stroke-leinen" strokeWidth={1} />
        {k.hervor && (
          <path d={k.hervor} className="fill-none stroke-wald/40" strokeWidth={1.6} strokeLinejoin="round" />
        )}

        {/* Ebene 3, vorne: die Marke für Höngg */}
        <circle cx={mx} cy={my} r={karte === 'schweiz' ? 26 : 34} className="fill-wald/10" />
        <circle cx={mx} cy={my} r={karte === 'schweiz' ? 9 : 12} className="fill-wald stroke-white" strokeWidth={4} />
      </svg>

      {/* Schild an der Marke, als HTML, damit die Schrift scharf bleibt und
          nicht mit dem SVG skaliert. Position in Prozent der Kartenfläche. */}
      <figcaption
        aria-hidden="true"
        className="absolute flex -translate-x-1/2 -translate-y-[calc(100%+18px)] items-center gap-2 whitespace-nowrap rounded-full bg-white px-3.5 py-2 shadow-[0_16px_32px_-12px_rgba(26,38,22,0.45)] ring-1 ring-leinen"
        style={{
          left: `${((mx + 20) / (k.breite + 40)) * 100}%`,
          top: `${((my + 20) / (k.hoehe + kante * 2 + 60)) * 100}%`,
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-wald" />
        <span className="label-mono text-wald">Zürich Höngg</span>
      </figcaption>
    </figure>
  )
}
