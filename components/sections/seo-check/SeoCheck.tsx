'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { heroReveal } from '@/lib/motion'
import { ndjsonZeilen } from '@/lib/seo-check/ndjson'
import { messzeitText, urteil } from '@/lib/seo-check/texte'
import type { Befund } from '@/lib/seo-check/typen'
import type { Ereignis } from '@/app/api/seo-check/route'
import AnalyseKarte from './AnalyseKarte'
import BefundZeile from './BefundZeile'
import Messring from './Messring'
import { LadezeitZeile, LaufendeZeile } from './LaufendeZeilen'

/**
 * Der kostenlose SEO-Check: Kopf mit Domain-Feld, darunter das Messprotokoll.
 * Die API streamt jeden Befund, sobald er gemessen ist. Angezeigt wird er
 * über eine kleine Warteschlange mit festem Abstand, damit auch ein
 * Duplikat (alle Befunde auf einmal) gestaffelt einläuft statt aufzuploppen.
 */

// So viele Prüfungen liefert die API (BefundId in lib/seo-check/typen.ts).
const ANZAHL_PRUEFUNGEN = 14
const ABSTAND_MS = 150
// Vor der Ladezeit etwas länger warten, damit der Balken sichtbar voll läuft.
const ABSTAND_LADEZEIT_MS = 500
const FEHLER_ALLGEMEIN = 'Die Prüfung ist abgebrochen. Prüf deine Verbindung und versuch es noch einmal.'

type Lauf = 'bereit' | 'laeuft' | 'fertig'
type Ergebnis = Extract<Ereignis, { typ: 'ergebnis' }>

export default function SeoCheck() {
  const ruhig = useReducedMotion() ?? false
  const lenis = useLenis()

  const [domain, setDomain] = useState('')
  const [gepruefteDomain, setGepruefteDomain] = useState('')
  const [lauf, setLauf] = useState<Lauf>('bereit')
  const [meldung, setMeldung] = useState('')
  const [phase, setPhase] = useState<'start' | 'seite' | 'pagespeed'>('start')
  const [empfangen, setEmpfangen] = useState<Befund[]>([])
  const [angezeigt, setAngezeigt] = useState(0)
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null)
  const [ansage, setAnsage] = useState('')

  const abbruch = useRef<AbortController | null>(null)
  const feld = useRef<HTMLInputElement>(null)
  const protokoll = useRef<HTMLElement>(null)

  useEffect(() => () => abbruch.current?.abort(), [])

  // Auf dem Handy liegt das Protokoll unter dem Feld: hinscrollen, sobald es da ist.
  useEffect(() => {
    if (lauf !== 'laeuft') return
    const ziel = protokoll.current
    if (ziel && ziel.getBoundingClientRect().top > window.innerHeight * 0.6) {
      lenis?.scrollTo(ziel, { offset: -88, immediate: ruhig })
    }
  }, [lauf, lenis, ruhig])

  // Warteschlange: einen Befund nach dem anderen zeigen.
  useEffect(() => {
    if (angezeigt >= empfangen.length) return
    const naechster = empfangen[angezeigt]
    const warte = ruhig ? 0 : naechster.id === 'pagespeed' ? ABSTAND_LADEZEIT_MS : ABSTAND_MS
    const t = setTimeout(() => setAngezeigt((n) => n + 1), warte)
    return () => clearTimeout(t)
  }, [angezeigt, empfangen, ruhig])

  const sichtbar = empfangen.slice(0, angezeigt)
  const allesGezeigt = angezeigt >= empfangen.length
  const fertig = lauf === 'fertig' && ergebnis !== null && allesGezeigt
  const messzeit = ergebnis?.gemessenAm ? messzeitText(ergebnis.gemessenAm) : null

  // Die Sprachausgabe hört nur Start und Ende: 14 einzelne Befunde würden sich überlagern
  // und den Fokus-Wechsel danach übertönen.
  useEffect(() => {
    if (!fertig || !ergebnis) return
    setAnsage(`Prüfung abgeschlossen: ${ergebnis.punktzahl} von 100 Punkten`)
  }, [fertig, ergebnis])

  const zurueckSetzen = useCallback(() => {
    abbruch.current?.abort()
    abbruch.current = null
    setLauf('bereit')
    setPhase('start')
    setEmpfangen([])
    setAngezeigt(0)
    setErgebnis(null)
  }, [])

  const abbrechenMit = (text: string) => {
    zurueckSetzen()
    setMeldung(text)
    setAnsage(text)
    // Wer mit der Tastatur arbeitet, soll direkt neu eingeben können, statt auf dem
    // inzwischen wieder aktiven Knopf oder im Nichts zu landen.
    feld.current?.focus()
  }

  const starten = async (e: React.FormEvent) => {
    e.preventDefault()
    if (lauf !== 'bereit') return
    const eingabe = domain.trim()
    if (!eingabe) {
      setMeldung('Gib die Adresse deiner Website ein, zum Beispiel deinefirma.ch.')
      setAnsage('Gib die Adresse deiner Website ein, zum Beispiel deinefirma.ch.')
      feld.current?.focus()
      return
    }

    const steuerung = new AbortController()
    abbruch.current = steuerung
    setMeldung('')
    setGepruefteDomain(eingabe.replace(/^https?:\/\//i, '').replace(/\/.*$/, ''))
    setLauf('laeuft')
    setAnsage('Prüfung gestartet.')

    try {
      const res = await fetch('/api/seo-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: eingabe }),
        signal: steuerung.signal,
      })
      if (!res.ok || !res.body) {
        const daten = (await res.json().catch(() => ({}))) as { fehler?: string }
        return abbrechenMit(daten.fehler ?? FEHLER_ALLGEMEIN)
      }

      let ende: Ergebnis | null = null
      for await (const ereignis of ndjsonZeilen<Ereignis>(res.body)) {
        if (steuerung.signal.aborted) return
        if (ereignis.typ === 'phase') setPhase(ereignis.phase)
        else if (ereignis.typ === 'befund') {
          const neu = ereignis.befund
          setEmpfangen((alt) => (alt.some((b) => b.id === neu.id) ? alt : [...alt, neu]))
        } else if (ereignis.typ === 'fehler') {
          // Den Stream ausdrücklich beenden, nicht nur die Schleife verlassen: sonst bliebe
          // die Verbindung bis zum Abbruch durch die Seite offen.
          void res.body.cancel().catch(() => {})
          return abbrechenMit(ereignis.fehler)
        }
        else if (ereignis.typ === 'ergebnis') ende = ereignis
      }
      if (steuerung.signal.aborted) return
      if (!ende) return abbrechenMit(FEHLER_ALLGEMEIN)

      const ergebnisDaten = ende
      // Was nicht einzeln gestreamt wurde, kommt mit dem Ergebnis nach; die Ladezeit bleibt hinten.
      setEmpfangen((alt) => {
        const fehlend = ergebnisDaten.befunde.filter((b) => !alt.some((a) => a.id === b.id))
        const alle = [...alt, ...fehlend]
        return [...alle.filter((b) => b.id !== 'pagespeed'), ...alle.filter((b) => b.id === 'pagespeed')]
      })
      setErgebnis(ergebnisDaten)
      setLauf('fertig')
    } catch {
      if (!steuerung.signal.aborted) abbrechenMit(FEHLER_ALLGEMEIN)
    }
  }

  const neuStarten = () => {
    zurueckSetzen()
    setDomain('')
    setMeldung('')
    setAnsage('')
    lenis?.scrollTo(0, { immediate: ruhig })
    // Nach dem Scrollen fokussieren, sonst springt der Browser vorher hin.
    setTimeout(() => feld.current?.focus({ preventScroll: true }), ruhig ? 0 : 400)
  }

  const aktiv = lauf !== 'bereit'
  const ladezeitDa = sichtbar.some((b) => b.id === 'pagespeed')
  const ladezeitAngekommen = empfangen.some((b) => b.id === 'pagespeed')
  const ohneLadezeit = sichtbar.filter((b) => b.id !== 'pagespeed').length
  // Google misst die Ladezeit parallel zu allem anderen, deshalb läuft der Balken ab dem
  // ersten Befund. Kam ein Ergebnis ohne Ladezeit, verschwindet die Zeile.
  const zeigeLadezeit = !fertig && !ladezeitDa && (sichtbar.length > 0 || phase === 'pagespeed')
  // «Läuft»-Zeile für die übrigen Prüfungen. Bei einem Duplikat kommt die Phase
  // «pagespeed» früh, deshalb erst ausblenden, wenn auch alles davor gezeigt ist.
  const zeigePlatzhalter =
    !fertig && ohneLadezeit < ANZAHL_PRUEFUNGEN - 1 && !(phase === 'pagespeed' && allesGezeigt)
  const okAnzahl = sichtbar.filter((b) => b.status === 'ok').length
  const gemessen = sichtbar.filter((b) => b.status !== 'unbekannt').length

  return (
    <>
      <section className="bg-sand px-6 pt-32 pb-14 md:pt-40 md:pb-20">
        <div className="mx-auto w-full max-w-seite">
          <p className="hero-in label-mono label-mono-gross mb-4 text-gruen" style={heroReveal(0.02)}>
            Kostenloser SEO-Check
          </p>
          <h1 className="hero-in max-w-5xl font-display font-bold text-h1-seite text-wald text-balance" style={heroReveal(0.06)}>
            Wie gut steht deine Website bei Google?
          </h1>

          <form onSubmit={starten} noValidate className="hero-in mt-10 max-w-3xl md:mt-14" style={heroReveal(0.12)}>
            <label htmlFor="seo-check-domain" className="sr-only">
              Adresse deiner Website
            </label>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:border sm:border-leinen sm:bg-white sm:p-2 sm:pl-6 sm:shadow-xl sm:shadow-wald/5 sm:transition-colors sm:focus-within:border-gruen">
              <div className="flex min-w-0 flex-1 items-center rounded-full border border-leinen bg-white px-5 py-3 transition-colors focus-within:border-gruen sm:border-0 sm:bg-transparent sm:p-0">
                <span className="mr-1 font-mono text-sm text-erde/50 sm:text-base" aria-hidden="true">
                  https://
                </span>
                <input
                  ref={feld}
                  id="seo-check-domain"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="deinefirma.ch"
                  value={aktiv ? gepruefteDomain : domain}
                  onChange={(e) => setDomain(e.target.value)}
                  readOnly={aktiv}
                  aria-invalid={meldung ? true : undefined}
                  aria-describedby={meldung ? 'seo-check-meldung seo-check-hinweis' : 'seo-check-hinweis'}
                  className="min-w-0 flex-1 bg-transparent py-1 font-display text-h4 text-wald placeholder:text-erde/35 focus:outline-none read-only:text-erde"
                />
              </div>
              <button type="submit" disabled={aktiv} className="btn-primary group shrink-0 py-4 disabled:opacity-60 sm:py-3.5">
                {lauf === 'laeuft' ? 'Wird geprüft' : 'Website prüfen'}
                {lauf === 'bereit' && <ArrowIcon bewegt />}
              </button>
            </div>

            {/* Der Fehlertext wird über die Live-Region angesagt (kein role="alert", sonst
                doppelt). Der Datenschutzhinweis bleibt auch bei einem Fehler stehen: Die
                Adresse wird gespeichert, sobald die Prüfung gestartet wurde. */}
            {meldung && (
              <p id="seo-check-meldung" className="mt-4 font-medium text-wald sm:pl-6">
                {meldung}
              </p>
            )}
            <p id="seo-check-hinweis" className={`${meldung ? 'mt-2' : 'mt-4'} text-sm text-erde/80 sm:pl-6`}>
              Die geprüfte Adresse speichern wir.{' '}
              <Link
                href="/datenschutz#seo-check"
                className="rounded-sm text-gruen underline underline-offset-2 transition-colors hover:text-gruen-dunkel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen"
              >
                Datenschutz
              </Link>
            </p>
          </form>
        </div>
      </section>

      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {ansage}
      </div>

      <AnimatePresence>
        {aktiv && (
          <motion.section
            ref={protokoll}
            key="protokoll"
            aria-labelledby="seo-check-protokoll-titel"
            initial={ruhig ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={ruhig ? undefined : { opacity: 0, transition: { duration: 0.2 } }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="scroll-mt-24 bg-sand px-6 pb-24 md:pb-32"
          >
            <div className="mx-auto w-full max-w-seite space-y-6">
              <div className="rounded-2xl border border-leinen bg-white p-6 sm:p-8 md:p-12">
                <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
                  <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-28">
                      <p className="label-mono text-gruen">{fertig ? 'Ergebnis' : 'Prüfung läuft'}</p>
                      <h2 id="seo-check-protokoll-titel" className="mt-3 break-words font-display font-bold text-h3 text-wald">
                        {gepruefteDomain}
                      </h2>
                      <div className="mt-8">
                        <Messring
                          befunde={sichtbar}
                          gesamt={ANZAHL_PRUEFUNGEN}
                          punktzahl={fertig && ergebnis ? ergebnis.punktzahl : null}
                          laeuft={!fertig}
                          ruhig={ruhig}
                        />
                      </div>
                      <div className="mt-8 min-h-[4.5rem] text-center">
                        {fertig && ergebnis ? (
                          <motion.div
                            initial={ruhig ? false : { opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: ruhig ? 0 : 0.9 }}
                          >
                            <p className="font-display font-bold text-h4 text-wald">{urteil(ergebnis.punktzahl)}</p>
                            <p className="mt-1 text-sm text-erde">
                              {okAnzahl} von {gemessen} gemessenen Punkten in Ordnung
                            </p>
                            {messzeit && <p className="mt-1 text-xs text-erde">{messzeit}</p>}
                          </motion.div>
                        ) : (
                          <p className="text-sm text-erde">Wir lesen deine Startseite so, wie Google sie sieht.</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="lg:col-span-7">
                    <ul className="divide-y divide-leinen border-y border-leinen" aria-label="Befunde">
                      {sichtbar.map((b) => (
                        <BefundZeile key={b.id} befund={b} ruhig={ruhig} />
                      ))}
                      {zeigePlatzhalter && (
                        <LaufendeZeile text={sichtbar.length === 0 ? 'Startseite wird geladen' : 'Weitere Prüfungen laufen'} ruhig={ruhig} />
                      )}
                      {zeigeLadezeit && <LadezeitZeile fertig={ladezeitAngekommen} ruhig={ruhig} />}
                    </ul>

                    {fertig && (
                      <motion.button
                        type="button"
                        onClick={neuStarten}
                        initial={ruhig ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: ruhig ? 0 : 1.2 }}
                        className="group mt-8 inline-flex items-center gap-2 rounded-sm font-display font-bold text-gruen transition-colors hover:text-gruen-dunkel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-4"
                      >
                        <ArrowIcon zurueck />
                        Andere Website prüfen
                      </motion.button>
                    )}
                  </div>
                </div>
              </div>

              {fertig && ergebnis && (
                <motion.div
                  initial={ruhig ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: ruhig ? 0 : 1.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <AnalyseKarte id={ergebnis.id} signatur={ergebnis.signatur} ruhig={ruhig} />
                </motion.div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
