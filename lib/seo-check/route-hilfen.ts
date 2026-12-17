import { NextResponse } from 'next/server'

// Gemeinsames für beide SEO-Check-Routen (Kurzcheck und Analyse anfordern).

export const FEHLER_NICHT_VERFUEGBAR = 'Der SEO-Check ist gerade nicht verfügbar. Versuch es später wieder.'
const FEHLER_ZU_GROSS = 'Anfrage zu gross.'
const MAX_BODY = 4096

export function fehler(meldung: string, status: number) {
  return NextResponse.json({ fehler: meldung }, { status })
}

// Grösse vor dem Parsen prüfen: Die Formulare senden nur wenige kurze Felder.
// Gibt das geparste JSON zurück, null bei kaputtem JSON oder eine fertige 413-Antwort.
export async function liesBody(req: Request): Promise<unknown | null | Response> {
  const laenge = Number(req.headers.get('content-length') ?? 0)
  if (laenge > MAX_BODY) return fehler(FEHLER_ZU_GROSS, 413)
  const text = await req.text()
  if (Buffer.byteLength(text) > MAX_BODY) return fehler(FEHLER_ZU_GROSS, 413)
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}
