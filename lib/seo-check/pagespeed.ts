import type { SeoFacts } from './typen'

const PAGESPEED_API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed'

type Optionen = { fetchImpl?: typeof fetch; timeoutMs?: number }

const zahl = (x: unknown): number | null => (typeof x === 'number' && Number.isFinite(x) ? x : null)

// PageSpeed ist eine Zugabe: Fehlt der Key, sagt Google 429 oder dauert es zu lange,
// gibt es einfach keinen Wert (null) und die Prüfung zeigt «nicht gemessen». Der Grund steht
// im Server-Log, sonst fällt ein fehlender Schlüssel nie auf (Google erlaubt ohne Schlüssel
// 0 Abfragen pro Tag). Geloggt wird nie die Anfrage selbst: Darin steht der Schlüssel.
export async function holePagespeed(url: string, key: string | undefined, opts: Optionen = {}): Promise<SeoFacts['pagespeed']> {
  const fetchImpl = opts.fetchImpl ?? fetch
  const anfrage = `${PAGESPEED_API}?url=${encodeURIComponent(url)}&strategy=mobile&category=performance${key ? `&key=${encodeURIComponent(key)}` : ''}`
  const abbruch = new AbortController()
  const uhr = setTimeout(() => abbruch.abort(), opts.timeoutMs ?? 30_000)
  try {
    const res = await fetchImpl(anfrage, {
      signal: abbruch.signal,
      headers: { accept: 'application/json' },
      // Next.js soll das Ergebnis nie zwischenspeichern: jede Prüfung misst neu.
      cache: 'no-store',
    })
    if (!res.ok) {
      const grund = res.status === 429 && !key ? 'PAGESPEED_API_KEY fehlt' : 'von Google abgelehnt'
      console.error(`seo-check: PageSpeed nicht gemessen, Status ${res.status}, ${grund}`)
      return null
    }
    const daten = (await res.json()) as {
      lighthouseResult?: {
        categories?: { performance?: { score?: unknown } }
        audits?: Record<string, { numericValue?: unknown } | undefined>
      }
    }
    const lh = daten?.lighthouseResult
    const score = zahl(lh?.categories?.performance?.score)
    const lcp = zahl(lh?.audits?.['largest-contentful-paint']?.numericValue)
    const cls = zahl(lh?.audits?.['cumulative-layout-shift']?.numericValue)
    if (score === null || lcp === null || cls === null) return null
    return { score: Math.round(score * 100), lcpMs: Math.round(lcp), cls: Math.round(cls * 1000) / 1000 }
  } catch (e) {
    console.error('seo-check: PageSpeed nicht gemessen,', abbruch.signal.aborted ? 'Zeitlimit erreicht' : e instanceof Error ? e.name : 'unbekannter Fehler')
    return null
  } finally {
    clearTimeout(uhr)
  }
}
