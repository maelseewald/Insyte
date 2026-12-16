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
  if (!salt) {
    console.error('seo-check: CHECKER_SALT fehlt in Produktion, CRM-Aufrufe übersprungen')
    return null
  }
  return createHmac('sha256', salt).update(ip).digest('hex')
}

export async function POST(req: Request) {
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fehler(FEHLER_DOMAIN, 400)
  }
  const roh = (body ?? {}) as { domain?: unknown; email?: unknown }
  const domain = typeof roh.domain === 'string' ? normalisiereDomain(roh.domain) : null
  if (!domain) return fehler(FEHLER_DOMAIN, 400)
  const email = typeof roh.email === 'string' ? roh.email.trim().toLowerCase() : ''
  if (!EMAIL.test(email)) return fehler(FEHLER_EMAIL, 400)

  const ipHash = hashIp(clientIp(req))
  const crmAktiv = ipHash !== null && !!process.env.CRM_URL && !!process.env.CHECKER_TOKEN
  if (ipHash !== null && !crmAktiv) console.error('seo-check: CRM_URL oder CHECKER_TOKEN fehlt, CRM-Aufrufe übersprungen')

  let status: 'OK' | 'LIMIT' | 'DUPLICATE' = 'OK'
  if (crmAktiv) status = await crmLimit({ ipHash, domain, email })
  if (status === 'LIMIT') return fehler(FEHLER_LIMIT, 429)

  const facts = await misst(domain, { pagespeedKey: process.env.PAGESPEED_API_KEY })
  // PRIVATE_ADRESSE gleich behandeln: nie verraten, dass eine interne Adresse erkannt wurde.
  if ('fehler' in facts) return fehler(FEHLER_NICHT_ERREICHBAR, 422)

  const score = punktzahl(facts.befunde)
  if (crmAktiv && status !== 'DUPLICATE') {
    await crmSpeichere({ domain, email, ipHash, score, facts, consentText })
  }
  return NextResponse.json({ punktzahl: score, befunde: kurzbewertung(facts.befunde) })
}
