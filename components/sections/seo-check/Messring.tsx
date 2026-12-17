'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, animate, motion } from 'framer-motion'
import type { Befund, BefundStatus } from '@/lib/seo-check/typen'

/**
 * Der Ring ist Fortschritt und Ergebnis in einem. Aussen ein Segment pro
 * Prüfung: Es färbt sich, sobald der Befund da ist, das nächste pulsiert
 * leise. Ist alles gemessen, zieht sich innen der Bogen der Punktzahl auf,
 * und die Zahl zählt mit.
 */

const GROESSE = 240
const MITTE = GROESSE / 2
const R_SEGMENTE = 112
const R_PUNKTE = 92
const LUECKE_GRAD = 5

const SEGMENT_FARBE: Record<BefundStatus, string> = {
  ok: 'stroke-gruen',
  warnung: 'stroke-erde/50',
  fehler: 'stroke-erde',
  unbekannt: 'stroke-erde/20',
}

function punkt(grad: number, r: number) {
  const rad = ((grad - 90) * Math.PI) / 180
  return `${(MITTE + r * Math.cos(rad)).toFixed(2)} ${(MITTE + r * Math.sin(rad)).toFixed(2)}`
}

// Bogen im Uhrzeigersinn, 0 Grad oben.
function bogen(von: number, bis: number, r: number) {
  return `M ${punkt(von, r)} A ${r} ${r} 0 ${bis - von > 180 ? 1 : 0} 1 ${punkt(bis, r)}`
}

function Zaehler({ ziel, ruhig }: { ziel: number; ruhig: boolean }) {
  const [wert, setWert] = useState(ruhig ? ziel : 0)
  useEffect(() => {
    if (ruhig) {
      setWert(ziel)
      return
    }
    const lauf = animate(0, ziel, { duration: 1.6, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => setWert(Math.round(v)) })
    return () => lauf.stop()
  }, [ziel, ruhig])
  return <>{wert}</>
}

export default function Messring({
  befunde,
  gesamt,
  punktzahl,
  laeuft,
  ruhig,
}: {
  befunde: Befund[]
  gesamt: number
  punktzahl: number | null
  laeuft: boolean
  ruhig: boolean
}) {
  const schritt = 360 / gesamt
  const fertig = punktzahl !== null

  return (
    <div className="relative mx-auto aspect-square w-56 sm:w-64 lg:w-72">
      {/* Der Ring ist Dekor und für Screenreader versteckt; das Ergebnis steht hier als Text. */}
      {fertig && <span className="sr-only">{punktzahl} von 100 Punkten</span>}
      <svg viewBox={`0 0 ${GROESSE} ${GROESSE}`} className="h-full w-full" aria-hidden="true">
        {Array.from({ length: gesamt }, (_, i) => {
          const b = befunde[i]
          const naechstes = laeuft && i === befunde.length
          const farbe = b ? SEGMENT_FARBE[b.status] : naechstes ? 'stroke-gruen/40 animate-pulse motion-reduce:animate-none' : 'stroke-leinen'
          return (
            <path
              key={i}
              d={bogen(i * schritt + LUECKE_GRAD / 2, (i + 1) * schritt - LUECKE_GRAD / 2, R_SEGMENTE)}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              className={`${farbe} transition-[stroke] duration-500 motion-reduce:transition-none`}
            />
          )
        })}
        <circle cx={MITTE} cy={MITTE} r={R_PUNKTE} fill="none" strokeWidth="12" className="stroke-leinen/60" />
        {fertig && (
          <motion.circle
            cx={MITTE}
            cy={MITTE}
            r={R_PUNKTE}
            fill="none"
            strokeWidth="12"
            strokeLinecap="round"
            className="stroke-gruen"
            transform={`rotate(-90 ${MITTE} ${MITTE})`}
            initial={ruhig ? false : { pathLength: 0 }}
            animate={{ pathLength: Math.max(punktzahl / 100, 0.001) }}
            transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
        <AnimatePresence mode="wait" initial={false}>
          {fertig ? (
            <motion.div
              key="punkte"
              className="flex flex-col items-center"
              initial={ruhig ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <span className="font-display font-bold text-stat text-wald tabular-nums">
                <Zaehler ziel={punktzahl} ruhig={ruhig} />
              </span>
              <span className="mt-1 text-sm text-erde">von 100</span>
            </motion.div>
          ) : (
            <motion.div
              key="fortschritt"
              className="flex flex-col items-center"
              exit={ruhig ? undefined : { opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.25 }}
            >
              <span className="font-display font-bold text-stat text-wald tabular-nums">{befunde.length}</span>
              <span className="mt-1 text-sm text-erde">von {gesamt} geprüft</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
