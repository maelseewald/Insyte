import { misst } from '@/lib/seo-check/abruf'
import { crmLimit, crmSpeichere, type LimitAntwort } from '@/lib/seo-check/crm'
import { normalisiereDomain } from '@/lib/seo-check/domain'
import { punktzahl } from '@/lib/seo-check/punktzahl'
import { FEHLER_NICHT_VERFUEGBAR, fehler, liesBody } from '@/lib/seo-check/route-hilfen'
import { hashIp, signiere } from '@/lib/seo-check/signatur'
import type { Befund, SeoFacts } from '@/lib/seo-check/typen'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const FEHLER_DOMAIN = 'Bitte gib eine gültige Domain an.'
const FEHLER_NICHT_ERREICHBAR = 'Deine Website war für unsere Prüfung nicht erreichbar. Stimmt die Adresse?'
const FEHLER_LIMIT = 'Du hast heute schon mehrere Checks gemacht. Versuch es morgen wieder.'
const FEHLER_TAGESLIMIT = 'Heute sind alle kostenlosen Checks vergeben. Versuch es morgen wieder.'
const MAX_DOMAIN = 253

// Zeitbudget: Vercel bricht nach maxDuration (60 s) hart ab, auch mitten im Stream. Alles
// zusammen muss in 55 s fertig sein, die letzten 8 s davon gehören dem Speichern im CRM.
const BUDGET_MS = 55_000
const RESERVE_SPEICHERN_MS = 8_000
const MIN_SPEICHERN_MS = 1_000

// Was der Browser zeilenweise bekommt (NDJSON). Task 4 liest genau diese Form.
export type Ereignis =
  | { typ: 'phase'; phase: 'seite' | 'pagespeed' }
  | { typ: 'befund'; befund: Befund }
  | { typ: 'ergebnis'; punktzahl: number; befunde: Befund[]; id: string | null; signatur: string | null; gemessenAm?: string }
  | { typ: 'fehler'; fehler: string }

function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip')?.trim() || 'unbekannt'
}

export async function POST(req: Request) {
  const frist = Date.now() + BUDGET_MS
  const gelesen = await liesBody(req)
  if (gelesen instanceof Response) return gelesen
  if (gelesen === null) return fehler(FEHLER_DOMAIN, 400)
  const roh = (gelesen ?? {}) as { domain?: unknown }
  const domain =
    typeof roh.domain === 'string' && roh.domain.length <= MAX_DOMAIN ? normalisiereDomain(roh.domain) : null
  if (!domain) return fehler(FEHLER_DOMAIN, 400)

  const produktion = process.env.NODE_ENV === 'production'
  // Die IP wird nie im Klartext weitergegeben, nur als HMAC. Ohne Salt in Produktion
  // gibt es keinen Hash und damit keine CRM-Aufrufe (null).
  const ipHash = hashIp(clientIp(req))
  const crmAktiv = ipHash !== null && !!process.env.CRM_URL && !!process.env.CHECKER_TOKEN
  // Ohne CRM gibt es kein Limit: In Produktion lieber nicht messen, sonst wäre der
  // Check unbegrenzt missbrauchbar. In der Entwicklung läuft er ohne CRM weiter.
  if (!crmAktiv && produktion) {
    console.error('seo-check: CRM_URL, CHECKER_TOKEN oder CHECKER_SALT fehlt, Check gesperrt')
    return fehler(FEHLER_NICHT_VERFUEGBAR, 503)
  }

  let limit: LimitAntwort = { status: 'OK' }
  if (crmAktiv) {
    limit = await crmLimit({ ipHash, domain })
    if (limit.status === 'FEHLER' && produktion) {
      console.error('seo-check: Limit-Prüfung beim CRM fehlgeschlagen, Check gesperrt')
      return fehler(FEHLER_NICHT_VERFUEGBAR, 503)
    }
  }
  if (limit.status === 'LIMIT') return fehler(FEHLER_LIMIT, 429)
  if (limit.status === 'TAGESLIMIT') return fehler(FEHLER_TAGESLIMIT, 429)
  const duplikat = limit.status === 'DUPLICATE' ? limit : null

  // Ab hier nur noch Ereignisse im Stream: Der Status ist schon 200 und bleibt es.
  let offen = true
  const kodierer = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      const sende = (e: Ereignis) => {
        if (!offen) return
        try {
          c.enqueue(kodierer.encode(JSON.stringify(e) + '\n'))
        } catch {
          offen = false
        }
      }
      void (async () => {
        try {
          let facts: SeoFacts
          let score: number
          if (duplikat) {
            // Dieselbe Domain wurde kürzlich gemessen: die gespeicherten Werte zeigen, nicht
            // neu messen, sonst wäre jede Wiederholung eine Messung ohne Limit.
            facts = duplikat.facts
            score = duplikat.score
            sende({ typ: 'phase', phase: 'seite' })
            for (const befund of facts.befunde) {
              if (befund.id === 'pagespeed') sende({ typ: 'phase', phase: 'pagespeed' })
              sende({ typ: 'befund', befund })
            }
          } else {
            const gemessen = await misst(domain, {
              pagespeedKey: process.env.PAGESPEED_API_KEY,
              frist: frist - RESERVE_SPEICHERN_MS,
              beiPhase: (phase) => sende({ typ: 'phase', phase }),
              beiBefund: (befund) => sende({ typ: 'befund', befund }),
            })
            // PRIVATE_ADRESSE gleich behandeln: nie verraten, dass eine interne Adresse erkannt wurde.
            if ('fehler' in gemessen) {
              sende({ typ: 'fehler', fehler: FEHLER_NICHT_ERREICHBAR })
              return
            }
            facts = gemessen
            score = punktzahl(facts.befunde)
          }

          // Vor dem Ergebnis speichern, damit die Kennung für die Analyse mitkommt. Scheitert
          // das, sieht der Besucher sein Ergebnis trotzdem, nur ohne Analyse-Angebot.
          let id: string | null = null
          if (crmAktiv) {
            const rest = frist - Date.now()
            if (rest >= MIN_SPEICHERN_MS) {
              id = await crmSpeichere({ domain, ipHash, score, facts, ...(duplikat ? { kopie: true } : {}) }, rest)
            } else console.error('seo-check: Zeitbudget aufgebraucht, Eintrag nicht gespeichert')
          }
          // Nur bei Duplikaten: Der Besucher sieht, wann die gezeigten Werte gemessen wurden, damit
          // ein älteres Ergebnis nicht wie eine frische Messung wirkt.
          sende({
            typ: 'ergebnis',
            punktzahl: score,
            befunde: facts.befunde,
            id,
            signatur: id ? signiere(id) : null,
            ...(duplikat ? { gemessenAm: facts.geprueftAm } : {}),
          })
        } catch (e) {
          console.error('seo-check: Messung abgebrochen', e instanceof Error ? e.message : e)
          sende({ typ: 'fehler', fehler: FEHLER_NICHT_ERREICHBAR })
        } finally {
          if (offen) {
            offen = false
            try {
              c.close()
            } catch {}
          }
        }
      })()
    },
    // Besucher hat die Seite verlassen: Messung und Speichern laufen fertig, gesendet wird nichts mehr.
    cancel() {
      offen = false
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  })
}
