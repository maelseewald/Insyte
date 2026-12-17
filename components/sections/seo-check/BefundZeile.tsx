'use client'

import { motion } from 'framer-motion'
import Haken from '@/components/ui/Haken'
import type { Befund, BefundStatus } from '@/lib/seo-check/typen'

/**
 * Eine Zeile im Messprotokoll. Zeichen und Wort zusammen tragen den Status,
 * damit er nicht nur an der Farbe hängt. Bei «ok» bleibt das Wort für
 * Screenreader, sichtbar stehen nur die Punkte, die Aufmerksamkeit brauchen.
 */

export const STATUS_WORT: Record<BefundStatus, string> = {
  ok: 'in Ordnung',
  warnung: 'teilweise',
  fehler: 'fehlt',
  unbekannt: 'nicht messbar',
}

function Kreuz() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-erde">
      <path d="M7 7l10 10M17 7L7 17" />
    </svg>
  )
}

function Teilweise() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" className="shrink-0 text-erde/60">
      <path d="M6 12h12" />
    </svg>
  )
}

function Offen() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" aria-hidden="true" className="shrink-0 text-erde/40">
      <circle cx="12" cy="12" r="7" />
    </svg>
  )
}

const ZEICHEN: Record<BefundStatus, () => JSX.Element> = {
  ok: () => <Haken />,
  warnung: Teilweise,
  fehler: Kreuz,
  unbekannt: Offen,
}

export default function BefundZeile({ befund, ruhig }: { befund: Befund; ruhig: boolean }) {
  const Zeichen = ZEICHEN[befund.status]
  return (
    <motion.li
      initial={ruhig ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-start gap-3.5 py-3.5"
    >
      <motion.span
        className="mt-[3px] flex"
        initial={ruhig ? false : { scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.35, delay: ruhig ? 0 : 0.12, ease: [0.34, 1.56, 0.64, 1] }}
      >
        <Zeichen />
      </motion.span>
      <span className={`min-w-0 flex-1 ${befund.status === 'unbekannt' ? 'text-erde' : 'text-wald'}`}>
        {befund.label}
      </span>
      <span className={befund.status === 'ok' ? 'sr-only' : 'mt-[3px] shrink-0 text-sm text-erde/70'}>
        {STATUS_WORT[befund.status]}
      </span>
    </motion.li>
  )
}
