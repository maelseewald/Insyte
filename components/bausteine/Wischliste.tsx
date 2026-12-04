'use client'

import { Children, useEffect, useRef, useState } from 'react'

/**
 * Karten, die man auf dem Handy seitlich durchwischt, mit Punkten darunter.
 * Ab `md` stehen sie im normalen Raster (`raster`, z. B. «md:grid-cols-3»).
 *
 * Reines CSS-Scrollen mit Einrasten (scroll-snap), kein Karussell-Skript:
 * Wischen fühlt sich an wie überall auf dem Handy, und ohne JavaScript
 * lässt sich trotzdem alles durchscrollen. Das Skript macht nur die Punkte.
 */
export default function Wischliste({
  children,
  raster,
  beschriftung,
}: {
  children: React.ReactNode
  /** Raster ab md, z. B. «md:grid-cols-3» oder «md:grid-cols-2 lg:grid-cols-4». */
  raster: string
  /** Wofür die Punkte stehen, für Screenreader, z. B. «Leistung». */
  beschriftung: string
}) {
  const karten = Children.toArray(children)
  const spur = useRef<HTMLDivElement>(null)
  const [aktiv, setAktiv] = useState(0)

  // Aktive Karte: die, deren linke Kante der Scrollposition am nächsten ist.
  useEffect(() => {
    const el = spur.current
    if (!el) return
    const onScroll = () => {
      const kinder = Array.from(el.children) as HTMLElement[]
      const start = el.scrollLeft + kinder[0].offsetLeft
      let naechste = 0
      kinder.forEach((k, i) => {
        if (Math.abs(k.offsetLeft - start) < Math.abs(kinder[naechste].offsetLeft - start)) naechste = i
      })
      // Am rechten Ende ist die letzte Karte aktiv, auch wenn sie nicht
      // ganz bis an den linken Rand rücken kann.
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 4) naechste = kinder.length - 1
      setAktiv(naechste)
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  const springe = (i: number) => {
    const el = spur.current
    if (!el) return
    const ziel = el.children[i] as HTMLElement
    el.scrollTo({ left: ziel.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: 'smooth' })
  }

  return (
    <>
      <div
        ref={spur}
        className={`-mx-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:grid md:gap-5 md:overflow-visible md:px-0 ${raster}`}
      >
        {karten.map((karte, i) => (
          <div key={i} className="w-[85%] shrink-0 snap-start md:w-auto">
            {karte}
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-center gap-1 md:hidden">
        {karten.map((_, i) => (
          // Trefferfläche mindestens 24x44 px (WCAG 2.2), der sichtbare Punkt ist klein.
          <button
            key={i}
            type="button"
            onClick={() => springe(i)}
            aria-label={`${beschriftung} ${i + 1} von ${karten.length}`}
            aria-current={i === aktiv ? 'true' : undefined}
            className="flex h-11 min-w-6 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
          >
            <span
              className={`block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                i === aktiv ? 'w-6 bg-wald' : 'w-2 bg-wald/25'
              }`}
            />
          </button>
        ))}
      </div>
    </>
  )
}
