import { createHmac } from 'node:crypto'
import { NextResponse } from 'next/server'
import { misst } from '@/lib/seo-check/abruf'
import { crmLimit, crmSpeichere } from '@/lib/seo-check/crm'
import { normalisiereDomain } from '@/lib/seo-check/domain'
import { kurzbewertung, punktzahl } from '@/lib/seo-check/punktzahl'
import { consentText } from '@/lib/seo-check/texte'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

const FEHLER_DOMAIN = 'Bitte gib eine gültige Domain an.'
const FEHLER_EMAIL = 'Bitte gib eine gültige E-Mail-Adresse an.'
const FEHLER_NICHT_ERREICHBAR = 'Deine Website war für unsere Prüfung nicht erreichbar. Stimmt die Adresse?'
const FEHLER_LIMIT = 'Du hast heute schon mehrere Checks gemacht. Versuch es morgen wieder.'

const FEHLER_NICHT_VERFUEGBAR = 'Der SEO-Check ist gerade nicht verfügbar. Versuch es später wieder.'
const FEHLER_ZU_GROSS = 'Anfrage zu gross.'
const MAX_BODY = 4096
const MAX_EMAIL = 254
const MAX_DOMAIN = 253

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function fehler(meldung: string, status: number) {
  return NextResponse.json({ fehler: meldung }, { status })
}

function clientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || req.headers.get('x-real-ip')?.trim() || 'unbekannt'
}

// Die IP wird nie im Klartext weitergegeben, nur als HMAC. Ohne Salt in Produktion
// gibt es keinen Hash und damit keine CRM-Aufrufe (null).
function hashIp(ip: string): string | null {
  const salt = process.env.CHECKER_SALT || (process.env.NODE_ENV !== 'production' ? 'nur-fuer-entwicklung' : '')
  if (!salt) return null
  return createHmac('sha256', salt).update(ip).digest('hex')
}

export async function POST(req: Request) {
  // Grösse vor dem Parsen prüfen: Das Formular sendet nur zwei kurze Felder.
  const laenge = Number(req.headers.get('content-length') ?? 0)
  if (laenge > MAX_BODY) return fehler(FEHLER_ZU_GROSS, 413)
  const text = await req.text()
  if (Buffer.byteLength(text) > MAX_BODY) return fehler(FEHLER_ZU_GROSS, 413)
  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    return fehler(FEHLER_DOMAIN, 400)
  }
  const roh = (body ?? {}) as { domain?: unknown; email?: unknown }
  const domain =
    typeof roh.domain === 'string' && roh.domain.length <= MAX_DOMAIN ? normalisiereDomain(roh.domain) : null
  if (!domain) return fehler(FEHLER_DOMAIN, 400)
  const email = typeof roh.email === 'string' ? roh.email.trim().toLowerCase() : ''
  if (email.length > MAX_EMAIL || !EMAIL.test(email)) return fehler(FEHLER_EMAIL, 400)

  const produktion = process.env.NODE_ENV === 'production'
  const ipHash = hashIp(clientIp(req))
  const crmAktiv = ipHash !== null && !!process.env.CRM_URL && !!process.env.CHECKER_TOKEN
  // Ohne CRM gibt es kein Limit: In Produktion lieber nicht messen, sonst wäre der
  // Check unbegrenzt missbrauchbar. In der Entwicklung läuft er ohne CRM weiter.
  if (!crmAktiv && produktion) {
    console.error('seo-check: CRM_URL, CHECKER_TOKEN oder CHECKER_SALT fehlt, Check gesperrt')
    return fehler(FEHLER_NICHT_VERFUEGBAR, 503)
  }

  let status: 'OK' | 'LIMIT' | 'DUPLICATE' = 'OK'
  if (crmAktiv) {
    const antwort = await crmLimit({ ipHash, domain, email })
    if (antwort === 'FEHLER') {
      if (produktion) {
        console.error('seo-check: Limit-Prüfung beim CRM fehlgeschlagen, Check gesperrt')
        return fehler(FEHLER_NICHT_VERFUEGBAR, 503)
      }
    } else status = antwort
  }
  if (status === 'LIMIT') return fehler(FEHLER_LIMIT, 429)

  const facts = await misst(domain, { pagespeedKey: process.env.PAGESPEED_API_KEY })
  // PRIVATE_ADRESSE gleich behandeln: nie verraten, dass eine interne Adresse erkannt wurde.
  if ('fehler' in facts) return fehler(FEHLER_NICHT_ERREICHBAR, 422)

  const score = punktzahl(facts.befunde)
  // Schlägt das Speichern fehl, bekommt der Besucher seine Bewertung trotzdem (crmSpeichere loggt).
  if (crmAktiv && status !== 'DUPLICATE') {
    await crmSpeichere({ domain, email, ipHash, score, facts, consentText })
  }
  return NextResponse.json({ punktzahl: score, befunde: kurzbewertung(facts.befunde) })
}
