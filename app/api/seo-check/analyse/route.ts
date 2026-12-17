import { NextResponse } from 'next/server'
import { crmAnalyse, ID_MUSTER } from '@/lib/seo-check/crm'
import { normalisiereEmail } from '@/lib/seo-check/email'
import { FEHLER_NICHT_VERFUEGBAR, fehler, liesBody } from '@/lib/seo-check/route-hilfen'
import { checkerSalt, pruefeSignatur } from '@/lib/seo-check/signatur'
import { consentText } from '@/lib/seo-check/texte'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const FEHLER_EMAIL = 'Bitte gib eine gültige E-Mail-Adresse an.'
const FEHLER_SIGNATUR = 'Diese Prüfung lässt sich nicht mehr zuordnen. Bitte starte den Check neu.'
const FEHLER_SCHON = 'Für diese Prüfung ist die Analyse schon angefordert.'

// Der Besucher hat sein Ergebnis gesehen und will jetzt den ausführlichen Bericht: Die
// E-Mail wird an den bestehenden Eintrag gehängt. Nur mit Kennung und passender Signatur
// aus dem Ergebnis, sonst könnte jeder fremde Einträge übernehmen.
export async function POST(req: Request) {
  const gelesen = await liesBody(req)
  if (gelesen instanceof Response) return gelesen
  if (gelesen === null) return fehler(FEHLER_EMAIL, 400)

  if (!checkerSalt() || !process.env.CRM_URL || !process.env.CHECKER_TOKEN) {
    console.error('seo-check: CRM_URL, CHECKER_TOKEN oder CHECKER_SALT fehlt, Analyse gesperrt')
    return fehler(FEHLER_NICHT_VERFUEGBAR, 503)
  }

  const roh = (gelesen ?? {}) as { id?: unknown; signatur?: unknown; email?: unknown }
  const id = typeof roh.id === 'string' && ID_MUSTER.test(roh.id) ? roh.id : null
  if (!id || typeof roh.signatur !== 'string' || !pruefeSignatur(id, roh.signatur)) {
    return fehler(FEHLER_SIGNATUR, 403)
  }
  // Dieselbe Regel wie im CRM: Was hier durchgeht, nimmt das CRM auch an.
  const email = typeof roh.email === 'string' ? normalisiereEmail(roh.email) : null
  if (!email) return fehler(FEHLER_EMAIL, 400)

  switch (await crmAnalyse(id, { email, consentText })) {
    case 'OK':
      return NextResponse.json({ ok: true })
    case 'SCHON_ANGEFORDERT':
      return fehler(FEHLER_SCHON, 409)
    case 'UNGUELTIG':
      return fehler(FEHLER_EMAIL, 400)
    // Gleiche Antwort wie bei falscher Signatur: nicht verraten, welche Kennungen es gibt.
    case 'NICHT_GEFUNDEN':
      return fehler(FEHLER_SIGNATUR, 403)
    default:
      return fehler(FEHLER_NICHT_VERFUEGBAR, 503)
  }
}
