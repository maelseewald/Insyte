import { domainToASCII } from 'node:url'

// Gleiche Regel wie im CRM (lib/seo-checks/email.ts), Fall für Fall dieselben Tests: Die
// Website und das CRM dürfen sich nie uneinig sein, ob eine Adresse gültig ist. Sonst
// misst die Website, und das CRM lehnt den Eintrag danach stumm ab.
//
// Lokaler Teil nur ASCII, weil viele Mailserver Umlaute vor dem @ nicht zustellen. Die
// Domain darf Umlaute haben und wird in Punycode gespeichert, damit beide Seiten dieselbe
// Schreibweise vergleichen (Duplikat-Erkennung).

const MAX_LAENGE = 254
const LOKAL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
// Endung: mindestens zwei Buchstaben oder eine Punycode-Endung (z. B. .xn--p1ai).
const ENDUNG = /^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/

export function normalisiereEmail(eingabe: string): string | null {
  const roh = eingabe.trim().toLowerCase()
  if (roh.length === 0 || roh.length > MAX_LAENGE) return null
  const teile = roh.split('@')
  if (teile.length !== 2) return null
  const [lokal, domain] = teile
  if (!LOKAL.test(lokal) || lokal.startsWith('.') || lokal.endsWith('.') || lokal.includes('..')) return null
  const ascii = domainToASCII(domain)
  if (!ascii) return null
  const labels = ascii.split('.')
  if (labels.length < 2 || !labels.every((l) => LABEL.test(l)) || !ENDUNG.test(labels[labels.length - 1])) return null
  const adresse = `${lokal}@${ascii}`
  return adresse.length <= MAX_LAENGE ? adresse : null
}
