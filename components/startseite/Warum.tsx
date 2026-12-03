'use client'

import { useRef } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion'

const AUSSAGE = '„The future depends on what you do today.“'
const URHEBER = 'Mahatma Gandhi'

/** Ein Wort, das sich einfärbt, sobald der Scrollfortschritt seine Stelle erreicht. */
function Wort({
  wort,
  fortschritt,
  von,
  bis,
}: {
  wort: string
  fortschritt: MotionValue<number>
  von: number
  bis: number
}) {
  const deckkraft = useTransform(fortschritt, [von, bis], [0.18, 1])
  return (
    <motion.span style={{ opacity: deckkraft }} className="inline-block">
      {wort}&nbsp;
    </motion.span>
  )
}

/**
 * Helle Zwischenfläche nach dem Hero: ein grosses Zitat, das sich beim
 * Scrollen Wort für Wort einfärbt. Bricht die zwei dunklen
 * Flächen (Hero, Projekte) auf und sagt in einem Satz, worum es geht.
 */
export default function Warum() {
  const ref = useRef<HTMLQuoteElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 85%', 'end 55%'],
  })
  const woerter = AUSSAGE.split(' ')

  return (
    <section className="bg-sand px-6 py-28 md:py-44">
      <div className="mx-auto max-w-seite">
        {/* Für Screenreader steht der Satz einmal am Stück, die einzelnen
            Wörter sind nur die sichtbare Animation. */}
        <figure>
          <blockquote
            ref={ref}
            className="max-w-6xl font-display font-bold text-h1 text-wald text-balance"
          >
            <span className="sr-only">{AUSSAGE}</span>
            <span aria-hidden="true">
              {woerter.map((wort, i) => (
                <Wort
                  key={i}
                  wort={wort}
                  fortschritt={scrollYProgress}
                  von={i / woerter.length}
                  bis={(i + 1) / woerter.length}
                />
              ))}
            </span>
          </blockquote>
          {/* Urheber auf eigener Zeile statt mit Gedankenstrich angehängt. */}
          <figcaption className="label-mono mt-8 text-erde/80">
            {URHEBER}
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
