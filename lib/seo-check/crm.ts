import type { SeoFacts } from './typen'

// Anbindung ans CRM. Fehler hier dürfen den Besucher nie ausbremsen: Er bekommt seine
// Kurzbewertung auch, wenn das CRM nicht antwortet. Deshalb wird nur geloggt.
// Alle Daten gehen im JSON-Body, nie in der URL (keine Personendaten in Logs).

const TIMEOUT_MS = 8_000

export type LimitStatus = 'OK' | 'LIMIT' | 'DUPLICATE'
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
  if (!url || !token) {
    console.error('seo-check: CRM_URL oder CHECKER_TOKEN fehlt, CRM-Aufruf übersprungen')
    return null
  }
  return { url: url.replace(/\/$/, ''), token }
}

async function post(pfad: string, body: unknown): Promise<Response | null> {
  const k = konfig()
  if (!k) return null
  try {
    return await fetch(`${k.url}${pfad}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${k.token}` },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
  } catch (e) {
    console.error('seo-check: CRM nicht erreichbar', pfad, e instanceof Error ? e.message : e)
    return null
  }
}

// Bei jedem Fehler «OK»: lieber einen Check zu viel erlauben als den Besucher abweisen.
export async function crmLimit(p: { ipHash: string; domain: string; email: string }): Promise<LimitStatus> {
  const res = await post('/api/seo-checks/limit', p)
  if (!res) return 'OK'
  try {
    if (!res.ok) throw new Error(`Status ${res.status}`)
    const { status } = (await res.json()) as { status?: string }
    return status === 'LIMIT' || status === 'DUPLICATE' ? status : 'OK'
  } catch (e) {
    console.error('seo-check: Limit-Antwort unbrauchbar', e instanceof Error ? e.message : e)
    return 'OK'
  }
}

export async function crmSpeichere(eintrag: CrmEintrag): Promise<void> {
  const res = await post('/api/seo-checks', eintrag)
  if (res && !res.ok && res.status !== 429) {
    console.error('seo-check: CRM hat den Eintrag abgelehnt, Status', res.status)
  }
}
