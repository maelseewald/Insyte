import type { Befund, SeoFacts } from './typen'

// Anbindung ans CRM. Fehler hier dürfen den Besucher nie ausbremsen: Er bekommt seine
// Kurzbewertung auch, wenn das CRM nicht antwortet. Deshalb wird nur geloggt.
// Alle Daten gehen im JSON-Body, nie in der URL (keine Personendaten in Logs).

const TIMEOUT_MS = 8_000

// DUPLICATE bringt die gespeicherten Messwerte mit: Dieselbe Domain wird innert 24 h nicht
// neu gemessen (egal von wem). Die Website zeigt die alten Werte und legt mit ihnen einen
// eigenen Eintrag an (kopie). TAGESLIMIT gilt für alle Besucher zusammen, LIMIT pro IP.
export type LimitAntwort =
  | { status: 'OK' | 'LIMIT' | 'TAGESLIMIT' }
  | { status: 'DUPLICATE'; score: number; facts: SeoFacts }
  | { status: 'FEHLER' }
export type CrmEintrag = {
  domain: string
  ipHash: string
  score: number
  facts: SeoFacts
  kopie?: boolean
}
export type AnalyseAntwort = 'OK' | 'UNGUELTIG' | 'NICHT_GEFUNDEN' | 'SCHON_ANGEFORDERT' | 'FEHLER'

// So sehen die Kennungen des CRM aus (cuid). Alles andere kommt nie in eine URL.
export const ID_MUSTER = /^[a-z0-9]{20,40}$/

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
export async function crmLimit(p: { ipHash: string; domain: string }): Promise<LimitAntwort> {
  const res = await post('/api/seo-checks/limit', p)
  if (!res) return { status: 'FEHLER' }
  try {
    if (!res.ok) throw new Error(`Status ${res.status}`)
    const daten = (await res.json()) as { status?: string; score?: unknown; facts?: unknown }
    const { status } = daten
    if (status === 'OK' || status === 'LIMIT' || status === 'TAGESLIMIT') return { status }
    if (status === 'DUPLICATE') {
      const { score, facts } = daten
      if (typeof score !== 'number' || !Number.isFinite(score) || !istFacts(facts)) {
        throw new Error('Duplikat ohne gültige Messwerte')
      }
      return { status, score, facts }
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

function istFacts(f: unknown): f is SeoFacts {
  if (!f || typeof f !== 'object') return false
  const x = f as Record<string, unknown>
  return (
    typeof x.geprueftAm === 'string' &&
    typeof x.url === 'string' &&
    (x.pagespeed === null || typeof x.pagespeed === 'object') &&
    Array.isArray(x.befunde) &&
    x.befunde.every(istBefund)
  )
}

// timeoutMs: was vom Zeitbudget der Route noch übrig ist, höchstens 8 s.
// Gibt die Kennung des neuen Eintrags zurück, bei jedem Fehler null (nur geloggt).
export async function crmSpeichere(eintrag: CrmEintrag, timeoutMs = TIMEOUT_MS): Promise<string | null> {
  const res = await post('/api/seo-checks', eintrag, Math.min(TIMEOUT_MS, timeoutMs))
  if (!res) return null
  try {
    if (res.status !== 201) throw new Error(`Status ${res.status}`)
    const { id } = (await res.json()) as { id?: unknown }
    if (typeof id !== 'string' || !ID_MUSTER.test(id)) throw new Error('Antwort ohne gültige Kennung')
    return id
  } catch (e) {
    console.error('seo-check: Eintrag nicht gespeichert', e instanceof Error ? e.message : e)
    return null
  }
}

// Hängt E-Mail und Einwilligung an einen bestehenden Kurzcheck. Die Kennung ist geprüft
// (ID_MUSTER), bevor sie in den Pfad kommt.
export async function crmAnalyse(id: string, p: { email: string; consentText: string }): Promise<AnalyseAntwort> {
  if (!ID_MUSTER.test(id)) return 'NICHT_GEFUNDEN'
  const res = await post(`/api/seo-checks/${id}/analyse`, p)
  if (!res) return 'FEHLER'
  res.body?.cancel().catch(() => {})
  if (res.status === 200) return 'OK'
  if (res.status === 400) return 'UNGUELTIG'
  if (res.status === 404) return 'NICHT_GEFUNDEN'
  if (res.status === 409) return 'SCHON_ANGEFORDERT'
  console.error('seo-check: Analyse-Anfrage vom CRM abgelehnt, Status', res.status)
  return 'FEHLER'
}
