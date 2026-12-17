import { createHmac, timingSafeEqual } from 'node:crypto'

// Wer das Ergebnis eines Kurzchecks sieht, bekommt die Kennung des CRM-Eintrags und eine
// Signatur dazu. Nur mit beidem lässt sich nachher eine E-Mail an genau diesen Eintrag
// hängen. Ohne Signatur könnte jeder fremde Einträge mit seiner Adresse versehen, sobald
// er eine Kennung errät oder sieht.

// Ein Salt für IP-Fingerabdruck und Signatur. In der Entwicklung reicht ein fester Wert,
// in Produktion fehlt er ganz (null): Dann gibt es weder Hash noch Signatur.
export function checkerSalt(): string | null {
  return process.env.CHECKER_SALT || (process.env.NODE_ENV !== 'production' ? 'nur-fuer-entwicklung' : null)
}

const hmac = (salt: string, wert: string) => createHmac('sha256', salt).update(wert).digest('hex')

// Wirft ohne Salt: Die Route signiert nur, wenn das CRM aktiv ist, und das setzt das Salt voraus.
export function signiere(id: string): string {
  const salt = checkerSalt()
  if (!salt) throw new Error('CHECKER_SALT fehlt')
  return hmac(salt, `analyse:${id}`)
}

// Zeitkonstant verglichen, damit sich die Signatur nicht Zeichen für Zeichen erraten lässt.
export function pruefeSignatur(id: string, signatur: string): boolean {
  const salt = checkerSalt()
  if (!salt || !/^[0-9a-f]{64}$/.test(signatur)) return false
  return timingSafeEqual(Buffer.from(hmac(salt, `analyse:${id}`), 'hex'), Buffer.from(signatur, 'hex'))
}

export function hashIp(ip: string): string | null {
  const salt = checkerSalt()
  return salt ? hmac(salt, ip) : null
}
