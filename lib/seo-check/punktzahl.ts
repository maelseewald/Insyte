import type { Befund, BefundStatus } from './typen'

// ok zählt voll, warnung halb, fehler nichts. Unbekanntes bleibt aussen vor,
// damit eine fehlende Messung (z. B. PageSpeed) niemanden bestraft.
export function punktzahl(befunde: Befund[]): number {
  const gewertet = befunde.filter((b) => b.status !== 'unbekannt')
  const summe = gewertet.reduce((s, b) => s + b.gewicht, 0)
  if (summe === 0) return 0
  const erreicht = gewertet.reduce((s, b) => s + (b.status === 'ok' ? b.gewicht : b.status === 'warnung' ? b.gewicht / 2 : 0), 0)
  return Math.round((erreicht / summe) * 100)
}

const REIHENFOLGE: BefundStatus[] = ['fehler', 'warnung', 'ok']

// Gleiche Regel wie im CRM: fehler, warnung, ok; je Gruppe nach Gewicht absteigend; höchstens 5.
export function kurzbewertung(befunde: Befund[]): Befund[] {
  return REIHENFOLGE.flatMap((status) =>
    befunde.filter((b) => b.status === status).sort((a, b) => b.gewicht - a.gewicht),
  ).slice(0, 5)
}
