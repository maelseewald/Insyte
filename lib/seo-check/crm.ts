import type { Befund, SeoFacts } from './typen'

// Anbindung ans CRM. Fehler hier dürfen den Besucher nie ausbremsen: Er bekommt seine
// Kurzbewertung auch, wenn das CRM nicht antwortet. Deshalb wird nur geloggt.
// Alle Daten gehen im JSON-Body, nie in der URL (keine Personendaten in Logs).

const TIMEOUT_MS = 8_000

// DUPLICATE bringt die gespeicherte Bewertung mit: Wer dieselbe Domain mit derselben
// E-Mail nochmals prüft, sieht sein altes Ergebnis, ohne dass neu gemessen wird. Sonst
// liesse sich über Duplikate beliebig oft und ohne Limit messen.
// TAGESLIMIT ist die Obergrenze für alle Besucher zusammen, LIMIT die pro IP.
export type LimitAntwort =
  | { status: 'OK' | 'LIMIT' | 'TAGESLIMIT' }
  | { status: 'DUPLICATE'; punktzahl: number; befunde: Befund[] }
  | { status: 'FEHLER' }
export type CrmEintrag = {
  domain: string
  email: string
  ipHash: string
  score: number
  facts: SeoFacts
  consentText: string
}

function konfig(): { url: string; token: string } | null {
  const url = process.env.CRM_URL
  const token = process.env.CHECKER_TOKEN
  if (!url || !token) return null
  return { url: url.replace(/\/$/, ''), token }
}

async function post(pfad: string, body: unknown, timeoutMs = TIMEOUT_MS): Promise<Response | null> {
  const k = konfig()
  if (!k) return null
  try {
    return await fetch(`${k.url}${pfad}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${k.token}` },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
    })
  } catch (e) {
    console.error('seo-check: CRM nicht erreichbar', pfad, e instanceof Error ? e.message : e)
    return null
  }
}

// Bei jedem Fehler «FEHLER»: Die Route entscheidet, ob sie in Produktion abbricht (kein
// Limit ohne CRM) oder in der Entwicklung weitermacht.
export async function crmLimit(p: { ipHash: string; domain: string; email: string }): Promise<LimitAntwort> {
  const res = await post('/api/seo-checks/limit', p)
  if (!res) return { status: 'FEHLER' }
  try {
    if (!res.ok) throw new Error(`Status ${res.status}`)
    const daten = (await res.json()) as { status?: string; punktzahl?: unknown; befunde?: unknown }
    const { status } = daten
    if (status === 'OK' || status === 'LIMIT' || status === 'TAGESLIMIT') return { status }
    if (status === 'DUPLICATE') {
      const { punktzahl, befunde } = daten
      if (typeof punktzahl !== 'number' || !Array.isArray(befunde) || !befunde.every(istBefund)) {
        throw new Error('Duplikat ohne gültige Bewertung')
      }
      return { status, punktzahl, befunde }
    }
    throw new Error('unbekannter Status')
  } catch (e) {
    console.error('seo-check: Limit-Antwort unbrauchbar', e instanceof Error ? e.message : e)
    return { status: 'FEHLER' }
  }
}

// Nur grob: Das CRM hat die Befunde beim Speichern schon streng geprüft.
function istBefund(b: unknown): b is Befund {
  if (!b || typeof b !== 'object') return false
  const x = b as Record<string, unknown>
  return typeof x.id === 'string' && typeof x.status === 'string' && typeof x.label === 'string'
}

// timeoutMs: was vom Zeitbudget der Route noch übrig ist, höchstens 8 s.
export async function crmSpeichere(eintrag: CrmEintrag, timeoutMs = TIMEOUT_MS): Promise<void> {
  const res = await post('/api/seo-checks', eintrag, Math.min(TIMEOUT_MS, timeoutMs))
  if (res && !res.ok && res.status !== 429) {
    console.error('seo-check: CRM hat den Eintrag abgelehnt, Status', res.status)
  }
}
