'use client'

import { useState } from 'react'
import Link from 'next/link'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Haken from '@/components/ui/Haken'
import { besucherHinweis, consentText } from '@/lib/seo-check/texte'
import type { Befund } from '@/lib/seo-check/typen'

/**
 * Formular des kostenlosen SEO-Checks. Die Messung läuft in der API und
 * dauert wegen PageSpeed bis zu einer Minute, darum steht während des
 * Wartens ein Hinweis mit Zeitangabe da und der Knopf ist gesperrt.
 * Fehlertexte kommen unverändert aus der API.
 */

type Zustand = 'bereit' | 'laeuft' | 'fertig' | 'fehler'
type Ergebnis = { punktzahl: number; befunde: Befund[] }

const FEHLER_ALLGEMEIN = 'Etwas hat nicht geklappt. Versuch es gleich noch einmal.'

const FELD_KLASSE =
  'w-full rounded-xl border border-leinen bg-white px-4 py-3.5 text-base text-wald placeholder:text-erde/50 focus-visible:outline-none focus-visible:border-gruen focus-visible:ring-2 focus-visible:ring-gruen/30 disabled:opacity-60'

const STATUS_TEXT: Record<Befund['status'], string> = {
  ok: 'In Ordnung',
  warnung: 'Verbesserungswürdig',
  fehler: 'Fehlt oder fehlerhaft',
  unbekannt: 'Nicht gemessen',
}

function Kreuz() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0 text-erde"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export default function SeoCheckFormular() {
  const [domain, setDomain] = useState('')
  const [email, setEmail] = useState('')
  const [zustand, setZustand] = useState<Zustand>('bereit')
  const [meldung, setMeldung] = useState('')
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null)

  const absenden = async (e: React.FormEvent) => {
    e.preventDefault()
    if (zustand === 'laeuft') return
    setZustand('laeuft')
    setMeldung('')
    try {
      const res = await fetch('/api/seo-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: domain.trim(), email: email.trim() }),
      })
      const daten = (await res.json()) as Partial<Ergebnis> & { fehler?: string }
      if (!res.ok || typeof daten.punktzahl !== 'number' || !daten.befunde) {
        setMeldung(daten.fehler ?? FEHLER_ALLGEMEIN)
        setZustand('fehler')
        return
      }
      setErgebnis({ punktzahl: daten.punktzahl, befunde: daten.befunde })
      setZustand('fertig')
    } catch {
      setMeldung(FEHLER_ALLGEMEIN)
      setZustand('fehler')
    }
  }

  const neu = () => {
    setErgebnis(null)
    setZustand('bereit')
  }

  if (zustand === 'fertig' && ergebnis) {
    return (
      <div role="status" className="rounded-2xl border border-leinen bg-white p-6 sm:p-8 md:p-10">
        <p className="label-mono text-gruen">Dein Ergebnis</p>
        <p className="mt-4 flex items-baseline gap-3 font-display font-bold text-wald">
          <span className="text-7xl leading-none sm:text-8xl">{ergebnis.punktzahl}</span>
          <span className="text-xl text-erde sm:text-2xl">von 100</span>
        </p>

        <ul className="mt-8 divide-y divide-leinen border-y border-leinen">
          {ergebnis.befunde.map((b) => (
            <li key={b.id} className="flex items-start gap-3 py-3.5 text-wald">
              <span className="mt-0.5">{b.status === 'ok' ? <Haken /> : <Kreuz />}</span>
              <span>
                {b.label}
                <span className="sr-only">: {STATUS_TEXT[b.status]}</span>
              </span>
            </li>
          ))}
        </ul>

        <p className="mt-6 max-w-xl text-erde leading-relaxed">{besucherHinweis}</p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href="/kontakt" className="group inline-flex items-center gap-2 font-medium text-wald transition-colors hover:text-gruen">
            Gespräch vereinbaren
            <ArrowIcon bewegt />
          </Link>
          <button
            type="button"
            onClick={neu}
            className="rounded-sm text-sm font-medium text-erde transition-colors hover:text-wald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
          >
            Andere Website prüfen
          </button>
        </div>
      </div>
    )
  }

  const laeuft = zustand === 'laeuft'

  return (
    <form
      onSubmit={absenden}
      noValidate
      className="rounded-2xl border border-leinen bg-white p-6 sm:p-8 md:p-10"
    >
      <div>
        <label htmlFor="seo-check-domain" className="mb-2 block text-sm font-medium text-wald">
          Adresse deiner Website
        </label>
        <input
          id="seo-check-domain"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="meinefirma.ch"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          disabled={laeuft}
          required
          className={FELD_KLASSE}
        />
      </div>

      <div className="mt-5">
        <label htmlFor="seo-check-email" className="mb-2 block text-sm font-medium text-wald">
          Deine E-Mail-Adresse
        </label>
        <input
          id="seo-check-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="deine@email.ch"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={laeuft}
          required
          className={FELD_KLASSE}
        />
      </div>

      {zustand === 'fehler' && (
        <p className="mt-4 text-sm text-red-700" role="alert">
          {meldung}
        </p>
      )}

      {laeuft && (
        <p className="mt-4 text-erde" role="status">
          Wir prüfen deine Website. Das dauert bis zu einer Minute.
        </p>
      )}

      {/* Einwilligung in normaler Textgrösse direkt über dem Knopf: wer
          absendet, stimmt dem Satz zu. */}
      <p className="mt-6 text-erde leading-relaxed">
        {consentText}{' '}
        <Link href="/datenschutz#seo-check" className="font-medium text-gruen underline underline-offset-2">
          Datenschutz zum SEO-Check
        </Link>
      </p>

      <button
        type="submit"
        disabled={laeuft}
        className="group mt-6 inline-flex items-center gap-2 rounded-full bg-gruen px-7 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-gruen-dunkel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:opacity-60"
      >
        {laeuft ? 'Wird geprüft…' : 'Website prüfen'}
        {!laeuft && <ArrowIcon bewegt />}
      </button>
    </form>
  )
}
