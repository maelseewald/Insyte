import { promises as dns } from 'node:dns'
import { isIPv4, isIPv6, type LookupFunction } from 'node:net'
import { Agent, fetch as undiciFetch } from 'undici'
import { normalisiereDomain } from './domain'
import { holePagespeed } from './pagespeed'
import { pruefeHtml, pruefeHttps, pruefePagespeed, pruefeRobots, pruefeSitemap } from './pruefungen'
import type { Befund, SeoFacts } from './typen'

// Dieses Modul ruft Adressen ab, die Besucher auf /seo-check eintippen. Es ist damit die
// Grenze gegen SSRF: Niemand darf über uns interne Dienste von Vercel (z. B. die
// Metadaten-Adresse 169.254.169.254) oder localhost erreichen. Deshalb wird jeder Sprung
// einzeln geprüft (Schema, Port, alle IP-Adressen des Hosts) und Weiterleitungen werden nie
// automatisch verfolgt.
//
// Gegen DNS-Rebinding (erste Auflösung öffentlich, zweite intern) prüft zusätzlich der
// undici-Agent beim Verbinden: Er löst den Host selbst über dieselbe Prüfung auf und
// verbindet nur mit Adressen, die gerade eben als öffentlich durchgegangen sind. Der
// Hostname für SNI und Host-Header bleibt der ursprüngliche.

export type Abruf = { endUrl: string; status: number; text: string }
export type AbrufFehler = { fehler: 'NICHT_ERREICHBAR' | 'PRIVATE_ADRESSE' | 'ZU_GROSS' }
export type Nachschlagen = (host: string) => Promise<string[]>
export type AbrufOptionen = {
  maxBytes?: number
  timeoutMs?: number
  lookup?: Nachschlagen
  fetchImpl?: typeof fetch
  // Frist der ganzen Messung: bricht den Abruf auch vor seinen eigenen 10 s ab.
  signal?: AbortSignal
}

const USER_AGENT = 'InsyteSeoCheck/1.0 (+https://insyte.ch/seo-check)'
const MAX_WEITERLEITUNGEN = 5
const MAX_BYTES = 2 * 1024 * 1024
const TIMEOUT_MS = 10_000
const WEITERLEITUNG = new Set([301, 302, 303, 307, 308])

// Alle Adressen, nicht nur die erste: Sonst könnte ein Host mit einer öffentlichen und
// einer internen Adresse durchrutschen, wenn fetch später die interne wählt.
const standardLookup: Nachschlagen = async (host) =>
  (await dns.lookup(host, { all: true, order: 'verbatim' })).map((a) => a.address)

// ---------- IP-Prüfung ----------

// Nicht öffentliche IPv4-Netze: «dieses Netz», privat, Carrier-NAT, Loopback, Link-Local
// (inkl. Cloud-Metadaten), IETF-Protokoll, Dokumentation, 6to4-Relay, Benchmark,
// Multicast, reserviert und Broadcast.
const GESPERRT_V4: [string, number][] = [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16],
  ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16],
  ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4],
]

const v4Zahl = (ip: string): number => ip.split('.').reduce((z, teil) => z * 256 + Number(teil), 0)

function v4Oeffentlich(zahl: number): boolean {
  // Division statt Bit-Operatoren: JavaScript rechnet Bits mit Vorzeichen.
  return !GESPERRT_V4.some(([netz, laenge]) => Math.floor(zahl / 2 ** (32 - laenge)) === Math.floor(v4Zahl(netz) / 2 ** (32 - laenge)))
}

// Zerlegt eine IPv6-Adresse in acht 16-Bit-Gruppen, inklusive «::» und angehängter IPv4.
function v6Gruppen(ip: string): number[] | null {
  let text = ip
  const ende = text.slice(text.lastIndexOf(':') + 1)
  if (ende.includes('.')) {
    // «::ffff:10.0.0.1» wird zu «::ffff:a00:1», danach gilt die normale Zerlegung.
    if (!isIPv4(ende)) return null
    const z = v4Zahl(ende)
    text = text.slice(0, -ende.length) + `${Math.floor(z / 65536).toString(16)}:${(z % 65536).toString(16)}`
  }
  const haelften = text.split('::')
  if (haelften.length > 2) return null
  const lies = (s: string) => (s === '' ? [] : s.split(':').map((g) => (/^[0-9a-f]{1,4}$/i.test(g) ? parseInt(g, 16) : NaN)))
  const vorne = lies(haelften[0])
  const hinten = haelften.length === 2 ? lies(haelften[1]) : []
  const luecke = 8 - vorne.length - hinten.length
  if (haelften.length === 2 ? luecke < 1 : luecke !== 0) return null
  const gruppen = [...vorne, ...Array<number>(luecke).fill(0), ...hinten]
  return gruppen.some(Number.isNaN) ? null : gruppen
}

function v6Oeffentlich(g: number[]): boolean {
  const eingebettet = (hoch: number, tief: number) => v4Oeffentlich(hoch * 65536 + tief)
  // IPv4-mapped (::ffff:a.b.c.d): zählt wie die eingebettete IPv4-Adresse.
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return eingebettet(g[6], g[7])
  // Erlaubt ist nur globales Unicast 2000::/3. Das sperrt ::, ::1, IPv4-kompatibel,
  // NAT64 (64:ff9b::/96), ULA fc00::/7, Link-Local fe80::/10, Site-Local und Multicast.
  if ((g[0] & 0xe000) !== 0x2000) return false
  // 2001::/23 (IETF-Protokolle, u. a. Teredo) und 2001:db8::/32 (Dokumentation).
  if (g[0] === 0x2001 && (g[1] < 0x200 || g[1] === 0xdb8)) return false
  // 6to4 (2002::/16) trägt eine IPv4-Adresse in sich, die selbst öffentlich sein muss.
  if (g[0] === 0x2002) return eingebettet(g[1], g[2])
  return true
}

export function istOeffentlicheIp(ip: string): boolean {
  if (isIPv4(ip)) return v4Oeffentlich(v4Zahl(ip))
  // Zonen-Angabe («%en0») gibt es nur bei Link-Local, die ohnehin gesperrt ist.
  const ohneZone = ip.split('%')[0]
  if (!isIPv6(ohneZone)) return false
  const gruppen = v6Gruppen(ohneZone)
  return gruppen !== null && v6Oeffentlich(gruppen)
}

// ---------- Abruf ----------

// Lookup für den Verbindungsaufbau (net.connect): löst neu auf, lehnt ab, sobald eine
// Adresse nicht öffentlich ist, und gibt nur geprüfte Adressen weiter. So verbindet der
// Agent nie mit einer Adresse, die wir nicht selbst geprüft haben.
export function verbindungsLookup(lookup: Nachschlagen, beiPrivat: () => void = () => {}): LookupFunction {
  return (hostname, options, callback) => {
    const fertig = callback as (fehler: NodeJS.ErrnoException | null, adresse: string | { address: string; family: number }[], familie?: number) => void
    lookup(hostname)
      .then((adressen) => {
        if (adressen.length === 0) throw Object.assign(new Error(`Keine Adresse für ${hostname}`), { code: 'ENOTFOUND' })
        if (!adressen.every(istOeffentlicheIp)) {
          beiPrivat()
          throw Object.assign(new Error(`Nicht öffentliche Adresse für ${hostname}`), { code: 'EPRIVATE' })
        }
        const familie = options.family === 4 || options.family === 6 ? options.family : null
        const liste = adressen
          .map((address) => ({ address, family: isIPv6(address) ? 6 : 4 }))
          .filter((a) => familie === null || a.family === familie)
        if (liste.length === 0) throw Object.assign(new Error(`Keine passende Adresse für ${hostname}`), { code: 'ENOTFOUND' })
        if (options.all) fertig(null, liste)
        else fertig(null, liste[0].address, liste[0].family)
      })
      .catch((fehler: NodeJS.ErrnoException) => fertig(fehler, []))
  }
}

class Abbruch extends Error {}

// Lässt auch Dinge ablaufen, die selbst kein Signal kennen (DNS, Stream-Lesen).
function mitFrist<T>(p: Promise<T>, signal: AbortSignal): Promise<T> {
  if (signal.aborted) return Promise.reject(new Abbruch())
  return new Promise<T>((resolve, reject) => {
    const weg = () => reject(new Abbruch())
    signal.addEventListener('abort', weg, { once: true })
    p.then(resolve, reject).finally(() => signal.removeEventListener('abort', weg))
  })
}

// Prüft eine Adresse vor jedem Sprung. null heisst: darf abgerufen werden.
async function pruefeZiel(url: URL, lookup: Nachschlagen, signal: AbortSignal): Promise<AbrufFehler | null> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return { fehler: 'NICHT_ERREICHBAR' }
  // URL setzt Standardports auf ''. Andere Ports (Redis, SSH, Admin-Oberflächen) nie.
  if (url.port !== '' && url.port !== '80' && url.port !== '443') return { fehler: 'NICHT_ERREICHBAR' }
  if (url.username || url.password) return { fehler: 'NICHT_ERREICHBAR' }
  // URL normalisiert Schreibweisen wie «2130706433» oder «0x7f.1» bereits zu 127.0.0.1.
  const host = url.hostname.replace(/^\[(.*)\]$/, '$1')
  if (isIPv4(host) || isIPv6(host)) return istOeffentlicheIp(host) ? null : { fehler: 'PRIVATE_ADRESSE' }
  let adressen: string[]
  try {
    adressen = await mitFrist(lookup(host), signal)
  } catch {
    return { fehler: 'NICHT_ERREICHBAR' }
  }
  if (adressen.length === 0) return { fehler: 'NICHT_ERREICHBAR' }
  return adressen.every(istOeffentlicheIp) ? null : { fehler: 'PRIVATE_ADRESSE' }
}

// Liest den Körper als Strom: Content-Length kann lügen oder fehlen.
async function liesBegrenzt(res: Response, maxBytes: number, signal: AbortSignal): Promise<Uint8Array | null> {
  if (!res.body) return new Uint8Array()
  const leser = res.body.getReader()
  const teile: Uint8Array[] = []
  let laenge = 0
  try {
    for (;;) {
      const { done, value } = await mitFrist(leser.read(), signal)
      if (done) break
      laenge += value.byteLength
      if (laenge > maxBytes) return null
      teile.push(value)
    }
  } finally {
    leser.cancel().catch(() => {})
  }
  const alles = new Uint8Array(laenge)
  let pos = 0
  for (const t of teile) {
    alles.set(t, pos)
    pos += t.byteLength
  }
  return alles
}

function dekodiere(bytes: Uint8Array, contentType: string | null): string {
  const zeichensatz = /charset=["']?([\w-]+)/i.exec(contentType ?? '')?.[1]
  try {
    return new TextDecoder(zeichensatz ?? 'utf-8').decode(bytes)
  } catch {
    return new TextDecoder('utf-8').decode(bytes)
  }
}

export async function holeSeite(url: string, opts: AbrufOptionen = {}): Promise<Abruf | AbrufFehler> {
  const { maxBytes = MAX_BYTES, timeoutMs = TIMEOUT_MS, lookup = standardLookup } = opts
  // Pro Aufruf ein eigener Agent: Er verbindet nur über den prüfenden Lookup und hält keine
  // Verbindungen zu anderen Hosts offen. undici.fetch statt globalem fetch, weil Next.js das
  // globale fetch umbaut und dort keinen eigenen Agent zulässt.
  let privatBeimVerbinden = false
  const agent = new Agent({ connect: { lookup: verbindungsLookup(lookup, () => (privatBeimVerbinden = true)) } })
  const fetchImpl = opts.fetchImpl ?? (undiciFetch as unknown as typeof fetch)
  // Eine Frist für alles zusammen (DNS, alle Sprünge, Lesen), damit niemand die Funktion aufhalten kann.
  const abbruch = new AbortController()
  const uhr = setTimeout(() => abbruch.abort(), timeoutMs)
  const aussen = opts.signal
  const vonAussen = () => abbruch.abort()
  if (aussen?.aborted) abbruch.abort()
  else aussen?.addEventListener('abort', vonAussen, { once: true })
  try {
    let aktuell: URL
    try {
      aktuell = new URL(url)
    } catch {
      return { fehler: 'NICHT_ERREICHBAR' }
    }
    for (let sprung = 0; ; sprung++) {
      const verboten = await pruefeZiel(aktuell, lookup, abbruch.signal)
      if (verboten) return verboten
      const res = await mitFrist(
        fetchImpl(aktuell.href, {
          redirect: 'manual',
          // Nie aus einem Cache und nie von Next.js zwischengespeichert: jede Prüfung misst neu.
          cache: 'no-store',
          // undici-Option, das globale RequestInit kennt sie nicht.
          ...({ dispatcher: agent } as RequestInit),
          signal: abbruch.signal,
          headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,text/plain,application/xml;q=0.9,*/*;q=0.8' },
        }),
        abbruch.signal,
      )
      const ziel = res.headers.get('location')
      if (WEITERLEITUNG.has(res.status) && ziel) {
        res.body?.cancel().catch(() => {})
        if (sprung >= MAX_WEITERLEITUNGEN) return { fehler: 'NICHT_ERREICHBAR' }
        try {
          aktuell = new URL(ziel, aktuell)
        } catch {
          return { fehler: 'NICHT_ERREICHBAR' }
        }
        continue
      }
      const bytes = await liesBegrenzt(res, maxBytes, abbruch.signal)
      if (!bytes) return { fehler: 'ZU_GROSS' }
      return { endUrl: aktuell.href, status: res.status, text: dekodiere(bytes, res.headers.get('content-type')) }
    }
  } catch {
    if (privatBeimVerbinden) return { fehler: 'PRIVATE_ADRESSE' }
    // Netzfehler, TLS-Fehler, Zeitüberschreitung: für Besucher ist das alles «nicht erreichbar».
    return { fehler: 'NICHT_ERREICHBAR' }
  } finally {
    clearTimeout(uhr)
    aussen?.removeEventListener('abort', vonAussen)
    agent.destroy().catch(() => {})
  }
}

// ---------- Messung ----------

export type MessOptionen = {
  lookup?: Nachschlagen
  fetchImpl?: typeof fetch
  pagespeedKey?: string
  // Zeitpunkt (ms seit 1970), bis zu dem die ganze Messung fertig sein muss. Die Route
  // läuft auf Vercel höchstens 60 s; ohne Frist könnten Seitenabrufe und PageSpeed
  // zusammen länger dauern, und der Besucher bekäme gar keine Antwort.
  frist?: number
  // Uhr zum Einspielen in Tests.
  jetzt?: () => number
  // Fortschritt für den Stream: jeder Befund, sobald er feststeht, und der Beginn der
  // Phasen. «pagespeed» heisst: Alles andere ist gemessen, es fehlt nur noch die Ladezeit.
  beiBefund?: (b: Befund) => void
  beiPhase?: (p: MessPhase) => void
}

export type MessPhase = 'seite' | 'pagespeed'

const PAGESPEED_MAX_MS = 30_000
const PAGESPEED_MIN_MS = 5_000

// Wie lange PageSpeed noch darf: höchstens 30 s, nie über die Frist hinaus. Unter 5 s
// lohnt sich die Anfrage nicht mehr (Google braucht fast immer länger), dann null.
export function pagespeedZeit(restMs: number): number | null {
  const zeit = Math.min(PAGESPEED_MAX_MS, restMs)
  return zeit < PAGESPEED_MIN_MS ? null : zeit
}

const erfolgreich = (r: Abruf | AbrufFehler): r is Abruf => !('fehler' in r) && r.status >= 200 && r.status < 300

async function holeRobots(origin: string, abruf: AbrufOptionen): Promise<string | null> {
  const r = await holeSeite(`${origin}/robots.txt`, abruf)
  return erfolgreich(r) ? r.text : null
}

async function hatSitemap(origin: string, robotsTxt: string | null, abruf: AbrufOptionen): Promise<boolean> {
  const ausRobots = (robotsTxt ?? '')
    .split(/\r?\n/)
    .map((z) => /^\s*sitemap\s*:\s*(\S+)/i.exec(z)?.[1])
    .find((u): u is string => !!u)
  const kandidaten = [...(ausRobots ? [ausRobots] : []), `${origin}/sitemap.xml`]
  for (const kandidat of kandidaten) {
    const r = await holeSeite(kandidat, abruf)
    // Sehr grosse Sitemaps gibt es wirklich: Wer über 2 MB liefert, hat eine.
    if ('fehler' in r && r.fehler === 'ZU_GROSS') return true
    // Prüft den Inhalt, weil viele Seiten auf unbekannte Pfade mit 200 und der Startseite antworten.
    if (erfolgreich(r) && (/<(urlset|sitemapindex)[\s>]/i.test(r.text) || /\.gz$/i.test(new URL(r.endUrl).pathname))) return true
  }
  return false
}

async function leitetAufHttpsUm(domain: string, abruf: AbrufOptionen): Promise<boolean> {
  const r = await holeSeite(`http://${domain}/`, abruf)
  return !('fehler' in r) && r.endUrl.startsWith('https://')
}

export async function misst(domain: string, opts: MessOptionen = {}): Promise<SeoFacts | { fehler: 'NICHT_ERREICHBAR' | 'PRIVATE_ADRESSE' }> {
  const d = normalisiereDomain(domain)
  if (!d) return { fehler: 'NICHT_ERREICHBAR' }
  const jetzt = opts.jetzt ?? Date.now
  const gesamt = new AbortController()
  const fristUhr = opts.frist === undefined ? null : setTimeout(() => gesamt.abort(), Math.max(0, opts.frist - jetzt()))
  try {
    return await misstMitFrist(d, opts, gesamt.signal, jetzt)
  } finally {
    if (fristUhr) clearTimeout(fristUhr)
  }
}

async function misstMitFrist(
  d: string,
  opts: MessOptionen,
  signal: AbortSignal,
  jetzt: () => number,
): Promise<SeoFacts | { fehler: 'NICHT_ERREICHBAR' | 'PRIVATE_ADRESSE' }> {
  const abruf: AbrufOptionen = { lookup: opts.lookup, fetchImpl: opts.fetchImpl, signal }
  const key = 'pagespeedKey' in opts ? opts.pagespeedKey : process.env.PAGESPEED_API_KEY
  // Rückrufe dürfen die Messung nie stören: Ein Fehler beim Senden (z. B. Besucher hat die
  // Seite verlassen) wird geschluckt, gemessen wird trotzdem fertig.
  const melde = (b: Befund): Befund => {
    try {
      opts.beiBefund?.(b)
    } catch {}
    return b
  }
  const phase = (p: MessPhase) => {
    try {
      opts.beiPhase?.(p)
    } catch {}
  }
  phase('seite')

  // normalisiereDomain entfernt «www.». Manche Seiten antworten nur unter www, deshalb
  // kommt www erst dran, wenn die nackte Domain weder über https noch http antwortet.
  let seite: Abruf | null = null
  let host = d
  for (const [schema, kandidat] of [['https', d], ['http', d], ['https', `www.${d}`], ['http', `www.${d}`]]) {
    const r = await holeSeite(`${schema}://${kandidat}/`, abruf)
    if ('fehler' in r && r.fehler === 'PRIVATE_ADRESSE') return { fehler: 'PRIVATE_ADRESSE' }
    if (erfolgreich(r)) {
      seite = r
      host = kandidat
      break
    }
  }
  if (!seite) return { fehler: 'NICHT_ERREICHBAR' }
  const ziel = new URL(seite.endUrl)
  const endUrl = seite.endUrl
  // Die HTML-Befunde stehen mit der Startseite fest und gehen sofort raus.
  const html = pruefeHtml(seite.text, endUrl).map(melde)

  // PageSpeed dauert am längsten, deshalb läuft alles andere gleichzeitig. Die Zeit dafür
  // richtet sich nach dem, was von der Frist noch übrig ist. holePagespeed wirft nie.
  const psZeit = opts.frist === undefined ? PAGESPEED_MAX_MS : pagespeedZeit(opts.frist - jetzt())
  const pagespeedLaeuft =
    psZeit === null ? Promise.resolve(null) : holePagespeed(endUrl, key, { fetchImpl: opts.fetchImpl, timeoutMs: psZeit })
  const [[robots, sitemap], https] = await Promise.all([
    holeRobots(ziel.origin, abruf).then(async (robotsTxt) => {
      const r = melde(pruefeRobots(robotsTxt, ziel.pathname))
      return [r, melde(pruefeSitemap(await hatSitemap(ziel.origin, robotsTxt, abruf)))] as const
    }),
    (ziel.protocol === 'https:' ? leitetAufHttpsUm(host, abruf) : Promise.resolve(false)).then((umleitung) =>
      melde(pruefeHttps(endUrl, umleitung)),
    ),
  ])
  // PageSpeed läuft schon seit dem Seitenabruf mit, wird aber immer zuletzt gemeldet: Der
  // Besucher sieht erst alle schnellen Befunde, dann wartet er nur noch auf die Ladezeit.
  phase('pagespeed')
  const pagespeed = await pagespeedLaeuft
  const ladezeit = melde(pruefePagespeed(pagespeed))

  return {
    geprueftAm: new Date().toISOString(),
    url: endUrl,
    befunde: [https, ...html, robots, sitemap, ladezeit],
    pagespeed,
  }
}
