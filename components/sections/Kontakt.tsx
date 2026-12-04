'use client'

import { useRef, useState } from 'react'
import NachtDeko from '@/components/ui/NachtDeko'
import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { fadeInUp } from '@/lib/motion'
import { BUSINESS } from '@/lib/site'
import GoogleBewertungen from '@/components/ui/GoogleBewertungen'

/**
 * Kontaktformular als Dialog: eine Frage, ein Feld, dann weiter. Vier
 * Schritte (Name, E-Mail, Anliegen, Nachricht), Fortschritt oben, Enter
 * geht weiter, Zurück ist immer möglich. Nach dem Senden steht an der
 * Stelle des Dialogs die Bestätigung.
 */

type FormState = 'idle' | 'loading' | 'success' | 'error'
type Feld = 'name' | 'email' | 'topic' | 'message'

const TOPICS = [
  'Website',
  'Web-App / Software',
  'Wartung & Support',
  'Bewerbung / Job',
  'Allgemeine Anfrage',
]

const SCHRITTE: { feld: Feld; frage: string; hinweis: string }[] = [
  { feld: 'name', frage: 'Wie heisst du?', hinweis: 'Vor- und Nachname reichen.' },
  { feld: 'email', frage: 'Wie erreichen wir dich?', hinweis: 'Wir antworten per E-Mail, innerhalb von 24 Stunden.' },
  { feld: 'topic', frage: 'Worum geht es?', hinweis: 'Eine Richtung genügt, den Rest klären wir im Gespräch.' },
  { feld: 'message', frage: 'Erzähl uns kurz davon.', hinweis: 'Zwei, drei Sätze reichen. Was soll entstehen, bis wann?' },
]

const FELD_CLASS =
  'w-full bg-transparent border-0 border-b border-sand/30 px-0 py-3 text-white text-xl md:text-2xl font-display font-bold placeholder:text-sand/30 placeholder:font-sans placeholder:font-normal placeholder:text-lg focus-visible:outline-none focus-visible:border-gruen transition-colors'

function pruefen(feld: Feld, wert: string): string | null {
  const v = wert.trim()
  if (!v) {
    return feld === 'topic' ? 'Bitte wähl ein Anliegen.' : 'Das Feld ist noch leer.'
  }
  if (feld === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    return 'Das sieht nicht nach einer E-Mail-Adresse aus.'
  }
  return null
}

export default function Kontakt() {
  const [form, setForm] = useState({ name: '', email: '', topic: '', message: '' })
  const [schritt, setSchritt] = useState(0)
  const [richtung, setRichtung] = useState<1 | -1>(1)
  const [fehler, setFehler] = useState<string | null>(null)
  const [state, setState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const ref = useRef<HTMLDivElement>(null)
  const feldRef = useRef<HTMLElement | null>(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const ohneBewegung = useReducedMotion() ?? false

  const gesendet = state === 'success'
  const aktuell = SCHRITTE[schritt]
  const letzter = schritt === SCHRITTE.length - 1

  // Nach einem Schrittwechsel bekommt das neue Feld den Fokus, sobald es
  // eingehängt ist (AnimatePresence baut es erst nach dem Ausblenden des
  // vorigen). Ein Timer wäre hier ein Wettlauf. Beim ersten Laden bleibt
  // der Fokus bewusst aus, damit die Seite nicht springt.
  const [gewechselt, setGewechselt] = useState(false)
  const fokus = (el: HTMLElement | null) => {
    feldRef.current = el
    if (el && gewechselt) el.focus()
  }

  const setzen = (feld: Feld, wert: string) => {
    setForm((f) => ({ ...f, [feld]: wert }))
    if (fehler) setFehler(null)
  }

  const absenden = async () => {
    setState('loading')
    setErrorMsg('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = (await res.json()) as { success?: boolean; error?: string }
      if (!res.ok || !data.success) {
        throw new Error(data.error ?? 'Unbekannter Fehler.')
      }
      setState('success')
    } catch (err) {
      setState('error')
      setErrorMsg(err instanceof Error ? err.message : 'Fehler beim Senden.')
    }
  }

  const weiter = () => {
    const f = pruefen(aktuell.feld, form[aktuell.feld])
    if (f) {
      setFehler(f)
      return
    }
    if (letzter) {
      void absenden()
      return
    }
    setGewechselt(true)
    setRichtung(1)
    setSchritt((s) => s + 1)
  }

  const zurueck = () => {
    if (schritt === 0) return
    setFehler(null)
    setGewechselt(true)
    setRichtung(-1)
    setSchritt((s) => s - 1)
  }

  // Enter geht weiter; in der Nachricht (mehrzeilig) erst mit Cmd/Ctrl.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter') return
    if (aktuell.feld === 'message' && !(e.metaKey || e.ctrlKey)) return
    e.preventDefault()
    weiter()
  }

  const gleiten = ohneBewegung
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 1 } }
    : {
        initial: { opacity: 0, x: 28 * richtung },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: -28 * richtung },
      }

  return (
    <section id="kontakt" data-nav-dunkel className="relative flex flex-1 flex-col justify-center overflow-hidden bg-nacht px-6 pt-36 pb-24 md:pt-40 md:pb-28">
      <NachtDeko />
      <motion.div
        ref={ref}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        variants={fadeInUp}
        className="relative mx-auto grid w-full max-w-seite gap-14 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-20"
      >
        {/* Links: Einleitung und direkte Wege */}
        <div>
          <p className="label-mono text-gruen mb-5">Kontakt</p>
          <h1 className="font-display font-bold text-h1 text-white text-balance">
            Lass uns über dein Projekt reden.
          </h1>
          <p className="mt-7 max-w-md text-sand/70 text-lg leading-relaxed">
            Schreib uns, wir melden uns innerhalb von 24 Stunden. Kein
            Verkaufsgespräch, kein Druck. Nur ein ehrliches Gespräch darüber,
            ob und wie wir helfen können.
          </p>
          <div className="mt-5">
            <GoogleBewertungen dunkel />
          </div>
          <dl className="mt-10 space-y-4 text-sm">
            <div className="flex gap-4">
              <dt className="w-16 shrink-0 font-mono text-xs tracking-[0.14em] uppercase text-sand/45 pt-0.5">Telefon</dt>
              <dd>
                <a href={`tel:${BUSINESS.phone}`} className="text-sand hover:text-white transition-colors">
                  {BUSINESS.phoneDisplay}
                </a>
              </dd>
            </div>
            <div className="flex gap-4">
              <dt className="w-16 shrink-0 font-mono text-xs tracking-[0.14em] uppercase text-sand/45 pt-0.5">Ort</dt>
              <dd className="text-sand/80">
                {BUSINESS.street}, {BUSINESS.postalCode} {BUSINESS.city}
              </dd>
            </div>
          </dl>
        </div>

        {/* Rechts: der Dialog im Panel */}
        <div className="rounded-2xl border border-sand/10 bg-white/[0.03] p-6 sm:p-8 md:p-10 lg:self-center">
        {gesendet ? (
          <div role="status" className="min-h-[22rem] flex flex-col justify-center">
            <p className="font-mono text-xs tracking-[0.16em] text-gruen">Unterwegs</p>
            <h2 className="mt-4 font-display font-bold text-h2 text-white">
              Danke, {form.name.trim().split(' ')[0]}.
            </h2>
            <p className="mt-4 max-w-md text-sand/70 text-lg leading-relaxed">
              Deine Nachricht ist bei uns. Wir melden uns innerhalb von 24
              Stunden per E-Mail an {form.email.trim()}.
            </p>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              weiter()
            }}
            noValidate
          >
            {/* Fortschritt */}
            <div className="flex items-center gap-4">
              <span className="font-mono text-xs tracking-[0.16em] text-sand/60">
                0{schritt + 1} / 0{SCHRITTE.length}
              </span>
              <span className="h-px flex-1 bg-sand/15" aria-hidden="true">
                <span
                  className="block h-px bg-gruen transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${((schritt + 1) / SCHRITTE.length) * 100}%` }}
                />
              </span>
            </div>

            <div className="relative mt-8 min-h-[13rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={aktuell.feld}
                  {...gleiten}
                  transition={{ duration: 0.26, ease: 'easeOut' }}
                >
                  <label
                    htmlFor={`kontakt-${aktuell.feld}`}
                    className="block font-display font-bold text-h3 text-white"
                  >
                    {aktuell.frage}
                  </label>
                  <p className="mt-3 text-base text-sand/55">{aktuell.hinweis}</p>

                  <div className="mt-8">
                    {aktuell.feld === 'name' && (
                      <input
                        ref={fokus}
                        id="kontakt-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Dein Name"
                        value={form.name}
                        onChange={(e) => setzen('name', e.target.value)}
                        onKeyDown={onKeyDown}
                        className={FELD_CLASS}
                      />
                    )}
                    {aktuell.feld === 'email' && (
                      <input
                        ref={fokus}
                        id="kontakt-email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        placeholder="deine@email.ch"
                        value={form.email}
                        onChange={(e) => setzen('email', e.target.value)}
                        onKeyDown={onKeyDown}
                        className={FELD_CLASS}
                      />
                    )}
                    {aktuell.feld === 'topic' && (
                      <div
                        id="kontakt-topic"
                        role="radiogroup"
                        aria-label="Anliegen"
                        className="flex flex-wrap gap-2.5"
                      >
                        {TOPICS.map((t, i) => {
                          const gewaehlt = form.topic === t
                          return (
                            <button
                              key={t}
                              ref={i === 0 ? fokus : undefined}
                              type="button"
                              role="radio"
                              aria-checked={gewaehlt}
                              onClick={() => {
                                setzen('topic', t)
                                setGewechselt(true)
                                setRichtung(1)
                                setSchritt(3)
                              }}
                              className={`rounded-full border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-2 focus-visible:ring-offset-nacht ${
                                gewaehlt
                                  ? 'border-gruen bg-gruen text-white'
                                  : 'border-sand/25 text-sand hover:border-sand/60'
                              }`}
                            >
                              {t}
                            </button>
                          )
                        })}
                      </div>
                    )}
                    {aktuell.feld === 'message' && (
                      <textarea
                        ref={fokus}
                        id="kontakt-message"
                        rows={4}
                        placeholder="Worum geht es? Kurze Beschreibung reicht."
                        value={form.message}
                        onChange={(e) => setzen('message', e.target.value)}
                        onKeyDown={onKeyDown}
                        className={`${FELD_CLASS} resize-none text-lg md:text-xl font-sans font-normal leading-relaxed`}
                      />
                    )}
                  </div>

                  {(fehler || state === 'error') && (
                    <p className="mt-3 text-sm text-red-400" role="alert">
                      {fehler ??
                        (errorMsg || 'Etwas hat nicht geklappt. Versuch es gleich noch einmal oder ruf uns an.')}
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex items-center gap-6">
              <button
                type="submit"
                disabled={state === 'loading'}
                className="hero-btn-primary disabled:opacity-60"
              >
                {letzter
                  ? state === 'loading'
                    ? 'Wird gesendet…'
                    : 'Abschicken'
                  : 'Weiter'}
                {!letzter && (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                )}
              </button>
              {schritt > 0 && (
                <button
                  type="button"
                  onClick={zurueck}
                  className="text-sm font-medium text-sand/60 hover:text-sand transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen rounded-sm"
                >
                  Zurück
                </button>
              )}
              {aktuell.feld !== 'topic' && (
                <span className="ml-auto hidden text-xs text-sand/40 sm:block">
                  {aktuell.feld === 'message' ? '⌘ + Enter' : 'Enter'} zum Weitergehen
                </span>
              )}
            </div>
          </form>
        )}
        </div>
      </motion.div>
    </section>
  )
}
