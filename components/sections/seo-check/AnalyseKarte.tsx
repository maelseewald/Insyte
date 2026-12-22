'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Haken from '@/components/ui/Haken'
import NachtDeko from '@/components/ui/NachtDeko'
import { besucherHinweis, consentText } from '@/lib/seo-check/texte'

/**
 * Zweiter Schritt nach dem Kurzcheck: Wer das Ergebnis gesehen hat, kann
 * den ausführlichen Bericht anfordern. Erst hier wird nach der E-Mail
 * gefragt. Ohne Kennung (Speichern im CRM fehlgeschlagen) lässt sich keine
 * Analyse anhängen, dann führt die Karte zum Kontaktformular.
 */

const FEHLER_ALLGEMEIN = 'Die Anfrage ist nicht angekommen. Prüf deine Verbindung und versuch es noch einmal.'

type Zustand = 'bereit' | 'sendet' | 'fertig'

export default function AnalyseKarte({
  id,
  signatur,
  ruhig,
}: {
  id: string | null
  signatur: string | null
  ruhig: boolean
}) {
  const [email, setEmail] = useState('')
  const [zustand, setZustand] = useState<Zustand>('bereit')
  const [meldung, setMeldung] = useState('')
  const feld = useRef<HTMLInputElement>(null)

  // Das Formular verschwindet beim Absenden, der Fokus ginge verloren: Der Bestätigungsblock
  // nimmt ihn auf. Er ist erst nach der Ausblend-Animation da, deshalb ein Ref-Callback.
  const fokussiere = useCallback((el: HTMLDivElement | null) => el?.focus(), [])

  // Bei einem Fehler zurück ins E-Mail-Feld. Es ist während des Sendens gesperrt, daher erst
  // fokussieren, wenn es wieder bereit ist.
  useEffect(() => {
    if (meldung && zustand === 'bereit') feld.current?.focus()
  }, [meldung, zustand])

  const absenden = async (e: React.FormEvent) => {
    e.preventDefault()
    if (zustand !== 'bereit') return
    setZustand('sendet')
    setMeldung('')
    try {
      const res = await fetch('/api/seo-check/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, signatur, email: email.trim() }),
      })
      const daten = (await res.json().catch(() => ({}))) as { ok?: boolean; fehler?: string }
      if (res.ok && daten.ok) {
        setZustand('fertig')
        return
      }
      setMeldung(daten.fehler ?? FEHLER_ALLGEMEIN)
    } catch {
      setMeldung(FEHLER_ALLGEMEIN)
    }
    setZustand('bereit')
  }

  const moeglich = id !== null && signatur !== null

  return (
    <div className="relative overflow-hidden rounded-2xl bg-nacht p-6 text-sand sm:p-8 md:p-12">
      <NachtDeko />
      <div className="relative grid gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h3 className="font-display font-bold text-h3 text-white text-balance">Ausführliche Analyse mit Massnahmen</h3>
          <p className="mt-4 max-w-md leading-relaxed text-sand/70">
            {moeglich
              ? 'Konkrete Verbesserungen für deine Website, dazu ein Blick auf Google-Profil, Suchbegriffe und Mitbewerber. Mit Reihenfolge, was du zuerst angehen solltest. Kostenlos, per E-Mail.'
              : 'Die ausführliche Analyse lässt sich gerade nicht anfordern. Schreib uns über das Kontaktformular, dann melden wir uns.'}
          </p>
        </div>

        <div className="lg:col-span-7">
          {/* Die Live-Region steht von Anfang an im DOM: Nachträglich eingefügte Regionen
              sagen viele Screenreader nicht an. */}
          <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
            {zustand === 'fertig' ? 'Anfrage ist bei uns. ' + besucherHinweis : ''}
          </div>
          {!moeglich ? (
            <Link href="/kontakt" className="hero-btn-primary group">
              Zum Kontaktformular
              <ArrowIcon bewegt />
            </Link>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              {zustand === 'fertig' ? (
                <motion.div
                  key="fertig"
                  ref={fokussiere}
                  tabIndex={-1}
                  initial={ruhig ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="flex items-start gap-4 rounded-sm focus-visible:outline-none"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-salbei">
                    <Haken />
                  </span>
                  <div>
                    <p className="font-display font-bold text-h4 text-white">Anfrage ist bei uns</p>
                    <p className="mt-2 max-w-lg leading-relaxed text-sand/70">{besucherHinweis}</p>
                  </div>
                </motion.div>
              ) : (
                <motion.form key="formular" onSubmit={absenden} noValidate exit={ruhig ? undefined : { opacity: 0, y: -8 }}>
                  <label htmlFor="seo-check-email" className="mb-2 block text-sm font-medium text-sand">
                    Deine E-Mail-Adresse
                  </label>
                  <input
                    ref={feld}
                    id="seo-check-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="du@deinefirma.ch"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={zustand === 'sendet'}
                    required
                    aria-invalid={meldung ? true : undefined}
                    aria-describedby={meldung ? 'seo-check-email-fehler' : undefined}
                    className="w-full rounded-xl border border-sand/20 bg-white/5 px-4 py-3.5 text-base text-white placeholder:text-sand/40 transition-colors focus-visible:border-gruen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen/60 disabled:opacity-60"
                  />
                  {meldung && (
                    <p id="seo-check-email-fehler" role="alert" className="mt-3 text-sm font-medium text-white">
                      {meldung}
                    </p>
                  )}
                  {/* Einwilligung in normaler Grösse direkt über dem Knopf: Wer
                      absendet, stimmt genau diesem Satz zu. */}
                  <p className="mt-6 max-w-xl leading-relaxed text-sand/70">{consentText}</p>
                  <button type="submit" disabled={zustand === 'sendet'} className="hero-btn-primary group mt-5 disabled:opacity-60">
                    {zustand === 'sendet' ? 'Wird angefordert' : 'Analyse anfordern'}
                    {zustand !== 'sendet' && <ArrowIcon bewegt />}
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  )
}
