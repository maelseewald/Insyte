'use client'

import { motion } from 'framer-motion'

/**
 * Zeilen für das, was gerade noch gemessen wird. Sie stehen am Ende des
 * Protokolls und machen Platz, sobald der echte Befund da ist. Ohne
 * Layout- und Ausblend-Animation: Zeilen, die gleichzeitig gleiten und
 * verschwinden, überlappen sich kurz.
 */

function Puls({ ruhig }: { ruhig: boolean }) {
  return (
    <span className="relative mt-[7px] flex h-2.5 w-2.5 shrink-0 mx-1" aria-hidden="true">
      {!ruhig && <span className="absolute inset-0 animate-ping rounded-full bg-gruen/50 motion-reduce:animate-none" />}
      <span className="relative h-2.5 w-2.5 rounded-full bg-gruen" />
    </span>
  )
}

export function LaufendeZeile({ text, ruhig }: { text: string; ruhig: boolean }) {
  return (
    <motion.li
      initial={ruhig ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-start gap-3.5 py-3.5 text-erde"
    >
      <Puls ruhig={ruhig} />
      <span>{text}</span>
    </motion.li>
  )
}

// Google braucht für die Ladezeit oft 10 bis 30 Sekunden. Der Balken läuft deshalb nach
// Zeit gegen 90 % und springt erst auf voll, wenn das Ergebnis wirklich da ist.
const LAUFZEIT_S = 30

export function LadezeitZeile({ fertig, ruhig }: { fertig: boolean; ruhig: boolean }) {
  return (
    <motion.li
      initial={ruhig ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-start gap-3.5 py-3.5 text-erde"
    >
      <Puls ruhig={ruhig} />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span>Ladezeit auf dem Handy</span>
          <span className="text-sm text-erde/70">bei Google gemessen, bis 30 Sekunden</span>
        </span>
        {ruhig ? (
          // Ohne Bewegung: kein wandernder Balken, nur der Zustand.
          <span className={`mt-3 block h-1 rounded-full ${fertig ? 'bg-gruen' : 'bg-leinen'}`} aria-hidden="true" />
        ) : (
          <span className="mt-3 block h-1 overflow-hidden rounded-full bg-leinen" aria-hidden="true">
            <motion.span
              className="block h-full rounded-full bg-gruen"
              initial={{ width: '2%' }}
              animate={{ width: fertig ? '100%' : '90%' }}
              transition={fertig ? { duration: 0.35, ease: 'easeOut' } : { duration: LAUFZEIT_S, ease: [0.25, 0.6, 0.4, 1] }}
            />
          </span>
        )}
      </span>
    </motion.li>
  )
}
