import { describe, expect, it, vi } from 'vitest'
import { istOeffentlicheIp, holeSeite, misst, pagespeedZeit, verbindungsLookup } from '../abruf'
import { holePagespeed } from '../pagespeed'

// Kleine Netz-Attrappen: kein Test darf ins echte Netz.
type Antwort = { status?: number; headers?: Record<string, string>; body?: string | Uint8Array | ReadableStream<Uint8Array> }
const antwort = (a: Antwort) => new Response((a.body ?? '') as BodyInit, { status: a.status ?? 200, headers: a.headers })
const fetchVon = (routen: Record<string, Antwort | (() => Response)>) =>
  vi.fn(async (eingabe: RequestInfo | URL) => {
    const url = String(eingabe)
    const r = routen[url]
    if (!r) throw new TypeError(`fetch failed: ${url}`)
    return typeof r === 'function' ? r() : antwort(r)
  }) as unknown as typeof fetch
const oeffentlich = async () => ['203.0.114.10']

describe('istOeffentlicheIp', () => {
  it.each([
    '10.0.0.1', '127.0.0.1', '::1', '169.254.169.254', '0.0.0.0', '100.64.0.1', '172.16.0.1', '172.31.255.255',
    '192.168.1.1', '224.0.0.1', '255.255.255.255', '240.0.0.1', '::', '::ffff:10.0.0.1', '::ffff:7f00:1',
    'fc00::1', 'fd12:3456::1', 'fe80::1', 'fe80::1%en0', 'ff02::1', '2001:db8::1', 'kein-ip', '',
    '::ffff:192.168.0.1', '0:0:0:0:0:ffff:a9fe:a9fe', '64:ff9b::a00:1', '2002:a00:1::', '2001::1', '::127.0.0.1', '1.2.3', '::ffff:1.2.3.4.5',
  ])('%s ist nicht öffentlich', (ip) => {
    expect(istOeffentlicheIp(ip)).toBe(false)
  })
  it.each(['8.8.8.8', '1.1.1.1', '172.32.0.1', '100.128.0.1', '2a00:1450:4001::1', '::ffff:8.8.8.8', '2002:808:808::1', '2a00:1450:4001:0:0:0:0:1'])('%s ist öffentlich', (ip) => {
    expect(istOeffentlicheIp(ip)).toBe(true)
  })
})

describe('holeSeite', () => {
  it('Weiterleitung kunde.ch → www.kunde.ch wird verfolgt', async () => {
    const fetchImpl = fetchVon({
      'https://kunde.ch/': { status: 301, headers: { location: 'https://www.kunde.ch/' } },
      'https://www.kunde.ch/': { body: '<html>hallo</html>', headers: { 'content-type': 'text/html' } },
    })
    const lookup = vi.fn(oeffentlich)
    const r = await holeSeite('https://kunde.ch/', { lookup, fetchImpl })
    expect(r).toEqual({ endUrl: 'https://www.kunde.ch/', status: 200, text: '<html>hallo</html>' })
    expect(lookup).toHaveBeenCalledWith('kunde.ch')
    expect(lookup).toHaveBeenCalledWith('www.kunde.ch')
  })

  it('relative Weiterleitung wird aufgelöst', async () => {
    const fetchImpl = fetchVon({
      'https://kunde.ch/': { status: 302, headers: { location: '/de/' } },
      'https://kunde.ch/de/': { body: 'ok' },
    })
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl })).toMatchObject({ endUrl: 'https://kunde.ch/de/', text: 'ok' })
  })

  it('sendet den User-Agent und folgt nie selbst', async () => {
    const fetchImpl = fetchVon({ 'https://kunde.ch/': { body: 'ok' } })
    await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl })
    const init = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1] as RequestInit
    expect(new Headers(init.headers).get('user-agent')).toBe('InsyteSeoCheck/1.0 (+https://insyte.ch/seo-check)')
    expect(init.redirect).toBe('manual')
    expect(init.cache).toBe('no-store')
  })

  it('Weiterleitung auf Host mit privater IP → PRIVATE_ADRESSE', async () => {
    const fetchImpl = fetchVon({ 'https://kunde.ch/': { status: 301, headers: { location: 'http://intern.kunde.ch/' } } })
    const lookup = async (host: string) => (host === 'intern.kunde.ch' ? ['10.0.0.5'] : ['203.0.114.10'])
    expect(await holeSeite('https://kunde.ch/', { lookup, fetchImpl })).toEqual({ fehler: 'PRIVATE_ADRESSE' })
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it('eine private unter mehreren Adressen reicht für PRIVATE_ADRESSE', async () => {
    const fetchImpl = fetchVon({ 'https://kunde.ch/': { body: 'ok' } })
    const lookup = async () => ['203.0.114.10', '127.0.0.1']
    expect(await holeSeite('https://kunde.ch/', { lookup, fetchImpl })).toEqual({ fehler: 'PRIVATE_ADRESSE' })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it.each(['http://127.0.0.1/', 'http://[::1]/', 'http://[::ffff:a00:1]/', 'http://2130706433/', 'http://169.254.169.254/latest/'])(
    'IP-Adresse als Host %s → PRIVATE_ADRESSE',
    async (url) => {
      const fetchImpl = fetchVon({})
      const lookup = vi.fn(oeffentlich)
      expect(await holeSeite(url, { lookup, fetchImpl })).toEqual({ fehler: 'PRIVATE_ADRESSE' })
      expect(fetchImpl).not.toHaveBeenCalled()
    },
  )

  it.each(['ftp://kunde.ch/', 'file:///etc/passwd', 'https://kunde.ch:8443/', 'http://kunde.ch:22/', 'https://user:pw@kunde.ch/'])(
    'unzulässige Adresse %s → NICHT_ERREICHBAR',
    async (url) => {
      const fetchImpl = fetchVon({})
      expect(await holeSeite(url, { lookup: oeffentlich, fetchImpl })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
      expect(fetchImpl).not.toHaveBeenCalled()
    },
  )

  it('Weiterleitung auf anderen Port → NICHT_ERREICHBAR', async () => {
    const fetchImpl = fetchVon({ 'https://kunde.ch/': { status: 307, headers: { location: 'http://kunde.ch:6379/' } } })
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
  })

  it('5 Weiterleitungen werden verfolgt, 6 → NICHT_ERREICHBAR', async () => {
    const kette = (n: number) => {
      const routen: Record<string, Antwort> = {}
      for (let i = 0; i < n; i++) routen[`https://kunde.ch/${i}`] = { status: 301, headers: { location: `/${i + 1}` } }
      routen[`https://kunde.ch/${n}`] = { body: 'ende' }
      return fetchVon(routen)
    }
    expect(await holeSeite('https://kunde.ch/0', { lookup: oeffentlich, fetchImpl: kette(5) })).toMatchObject({ text: 'ende' })
    expect(await holeSeite('https://kunde.ch/0', { lookup: oeffentlich, fetchImpl: kette(6) })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
  })

  it('Antwort über 2 MB → ZU_GROSS, auch ohne Content-Length', async () => {
    let gelesen = 0
    const stueck = new Uint8Array(64 * 1024).fill(97)
    const strom = new ReadableStream<Uint8Array>({
      pull(c) {
        gelesen += stueck.length
        if (gelesen > 10 * 1024 * 1024) c.close()
        else c.enqueue(stueck)
      },
    })
    const fetchImpl = fetchVon({ 'https://kunde.ch/': () => new Response(strom, { status: 200 }) })
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl })).toEqual({ fehler: 'ZU_GROSS' })
    // Bricht nach gut 2 MB ab, statt alles zu lesen.
    expect(gelesen).toBeLessThan(3 * 1024 * 1024)
  })

  it('genau 2 MB gehen noch', async () => {
    const fetchImpl = fetchVon({ 'https://kunde.ch/': { body: new Uint8Array(2 * 1024 * 1024).fill(97) } })
    const r = await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl })
    expect('text' in r && r.text.length).toBe(2 * 1024 * 1024)
  })

  it('DNS-Fehler und Netzfehler → NICHT_ERREICHBAR', async () => {
    const fetchImpl = fetchVon({})
    expect(await holeSeite('https://kunde.ch/', { lookup: async () => { throw new Error('ENOTFOUND') }, fetchImpl })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(await holeSeite('https://kunde.ch/', { lookup: async () => [], fetchImpl })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
  })

  it('Zeitüberschreitung → NICHT_ERREICHBAR', async () => {
    const fetchImpl = vi.fn((_u: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abgebrochen')))),
    ) as unknown as typeof fetch
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl, timeoutMs: 20 })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
  })

  it('Frist von aussen bricht vor den eigenen 10 s ab', async () => {
    const fetchImpl = vi.fn((_u: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abgebrochen')))),
    ) as unknown as typeof fetch
    const aussen = new AbortController()
    const start = Date.now()
    setTimeout(() => aussen.abort(), 20)
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl, signal: aussen.signal })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(Date.now() - start).toBeLessThan(2000)
    // Schon abgelaufen: gar kein Abruf mehr.
    const fetch2 = fetchVon({ 'https://kunde.ch/': { body: 'x' } })
    expect(await holeSeite('https://kunde.ch/', { lookup: oeffentlich, fetchImpl: fetch2, signal: AbortSignal.abort() })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(fetch2).not.toHaveBeenCalled()
  })

  it('hängendes DNS läuft auch in die Zeitüberschreitung', async () => {
    const lookup = () => new Promise<string[]>(() => {})
    expect(await holeSeite('https://kunde.ch/', { lookup, fetchImpl: fetchVon({}), timeoutMs: 20 })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
  })
})

describe('Verbindungsaufbau gegen DNS-Rebinding', () => {
  // Ruft den Lookup so auf, wie net.connect es tut.
  const frage = (lookup: ReturnType<typeof verbindungsLookup>, options: { all?: boolean; family?: number }) =>
    new Promise<{ fehler: unknown; adresse: unknown; familie?: number }>((resolve) =>
      lookup('kunde.ch', options as never, ((fehler: unknown, adresse: unknown, familie?: number) => resolve({ fehler, adresse, familie })) as never),
    )

  it('gibt nur geprüfte öffentliche Adressen weiter', async () => {
    const l = verbindungsLookup(async () => ['203.0.114.10', '2a00:1450:4001::1'])
    expect(await frage(l, { all: true })).toMatchObject({
      fehler: null,
      adresse: [{ address: '203.0.114.10', family: 4 }, { address: '2a00:1450:4001::1', family: 6 }],
    })
    expect(await frage(l, {})).toMatchObject({ fehler: null, adresse: '203.0.114.10', familie: 4 })
    expect(await frage(l, { family: 6 })).toMatchObject({ fehler: null, adresse: '2a00:1450:4001::1', familie: 6 })
  })

  it('lehnt ab, sobald eine Adresse privat ist', async () => {
    let gemeldet = false
    const l = verbindungsLookup(async () => ['203.0.114.10', '10.0.0.1'], () => (gemeldet = true))
    expect((await frage(l, { all: true })).fehler).toBeInstanceOf(Error)
    expect(gemeldet).toBe(true)
  })

  it('erste Auflösung öffentlich, zweite privat: echter Abruf scheitert ohne Inhalt', async () => {
    // Ohne fetchImpl läuft der echte undici-Weg. Der Agent löst beim Verbinden erneut auf,
    // bekommt die private Adresse und verbindet nie: kein Netzverkehr.
    let aufrufe = 0
    const lookup = async () => (++aufrufe === 1 ? ['203.0.114.10'] : ['127.0.0.1'])
    const r = await holeSeite('https://kunde.ch/', { lookup, timeoutMs: 2000 })
    expect(r).toEqual({ fehler: 'PRIVATE_ADRESSE' })
    expect(aufrufe).toBeGreaterThanOrEqual(2)
  })
})

describe('holePagespeed', () => {
  const psUrl = (key?: string) =>
    `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=${encodeURIComponent('https://kunde.ch/')}&strategy=mobile&category=performance${key ? `&key=${key}` : ''}`
  const lighthouse = {
    lighthouseResult: {
      categories: { performance: { score: 0.637 } },
      audits: { 'largest-contentful-paint': { numericValue: 3210.4 }, 'cumulative-layout-shift': { numericValue: 0.051 } },
    },
  }

  it('liest Score, LCP und CLS', async () => {
    const fetchImpl = fetchVon({ [psUrl('abc')]: { body: JSON.stringify(lighthouse) } })
    expect(await holePagespeed('https://kunde.ch/', 'abc', { fetchImpl })).toEqual({ score: 64, lcpMs: 3210, cls: 0.051 })
  })

  it('fragt ohne Cache', async () => {
    const fetchImpl = fetchVon({ [psUrl('abc')]: { body: JSON.stringify(lighthouse) } })
    await holePagespeed('https://kunde.ch/', 'abc', { fetchImpl })
    const init = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1] as RequestInit
    expect(init.cache).toBe('no-store')
  })

  it('ohne Key wird trotzdem gefragt', async () => {
    const fetchImpl = fetchVon({ [psUrl()]: { body: JSON.stringify(lighthouse) } })
    expect(await holePagespeed('https://kunde.ch/', undefined, { fetchImpl })).toMatchObject({ score: 64 })
  })

  it('holePagespeed bei 429 → null', async () => {
    const fetchImpl = fetchVon({ [psUrl()]: { status: 429, body: '{}' } })
    expect(await holePagespeed('https://kunde.ch/', undefined, { fetchImpl })).toBeNull()
  })

  it('loggt den Grund, aber nie den Schlüssel', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await holePagespeed('https://kunde.ch/', undefined, { fetchImpl: fetchVon({ [psUrl()]: { status: 429, body: '{}' } }) })
      expect(log.mock.calls.flat().join(' ')).toContain('PAGESPEED_API_KEY fehlt')
      log.mockClear()
      // Der Netzfehler der Attrappe nennt die ganze Adresse samt Schlüssel.
      await holePagespeed('https://kunde.ch/', 'geheim', { fetchImpl: fetchVon({}) })
      await holePagespeed('https://kunde.ch/', 'geheim', { fetchImpl: fetchVon({ [psUrl('geheim')]: { status: 403, body: '{}' } }) })
      expect(log).toHaveBeenCalledTimes(2)
      expect(log.mock.calls.flat().join(' ')).not.toContain('geheim')
    } finally {
      log.mockRestore()
    }
  })

  it('kaputtes JSON, fehlende Werte oder Netzfehler → null', async () => {
    expect(await holePagespeed('https://kunde.ch/', 'abc', { fetchImpl: fetchVon({ [psUrl('abc')]: { body: 'nein' } }) })).toBeNull()
    expect(await holePagespeed('https://kunde.ch/', 'abc', { fetchImpl: fetchVon({ [psUrl('abc')]: { body: '{"lighthouseResult":{}}' } }) })).toBeNull()
    expect(await holePagespeed('https://kunde.ch/', 'abc', { fetchImpl: fetchVon({}) })).toBeNull()
  })
})

describe('misst', () => {
  const html = '<html lang="de"><head><title>Kunde</title></head><body><h1>Hallo</h1></body></html>'

  it('setzt alle 14 Befunde aus Startseite, robots, Sitemap, Umleitung und PageSpeed zusammen', async () => {
    const fetchImpl = fetchVon({
      'https://kunde.ch/': { status: 301, headers: { location: 'https://www.kunde.ch/' } },
      'https://www.kunde.ch/': { body: html },
      'https://www.kunde.ch/robots.txt': { body: 'User-agent: *\nDisallow: /admin\nSitemap: https://www.kunde.ch/karte.xml' },
      'https://www.kunde.ch/karte.xml': { body: '<?xml version="1.0"?><urlset></urlset>' },
      'http://kunde.ch/': { status: 301, headers: { location: 'https://www.kunde.ch/' } },
    })
    const r = await misst('kunde.ch', { lookup: oeffentlich, fetchImpl, pagespeedKey: undefined })
    if ('fehler' in r) throw new Error(r.fehler)
    expect(r.url).toBe('https://www.kunde.ch/')
    expect(Number.isNaN(Date.parse(r.geprueftAm))).toBe(false)
    expect(r.befunde).toHaveLength(14)
    expect(new Set(r.befunde.map((b) => b.id)).size).toBe(14)
    const status = Object.fromEntries(r.befunde.map((b) => [b.id, b.status]))
    expect(status).toMatchObject({ https: 'ok', robots: 'ok', sitemap: 'ok', pagespeed: 'unbekannt' })
    expect(r.pagespeed).toBeNull()
  })

  it('ohne https fällt auf http zurück, sucht sitemap.xml', async () => {
    const fetchImpl = fetchVon({
      'http://kunde.ch/': { body: html },
      'http://kunde.ch/sitemap.xml': { body: '<sitemapindex></sitemapindex>' },
    })
    const r = await misst('kunde.ch', { lookup: oeffentlich, fetchImpl })
    if ('fehler' in r) throw new Error(r.fehler)
    const status = Object.fromEntries(r.befunde.map((b) => [b.id, b.status]))
    expect(status).toMatchObject({ https: 'fehler', robots: 'warnung', sitemap: 'ok' })
  })

  it('antwortet die nackte Domain nicht, wird www versucht', async () => {
    const fetchImpl = fetchVon({
      'https://www.kunde.ch/': { body: html },
      'http://www.kunde.ch/': { status: 301, headers: { location: 'https://www.kunde.ch/' } },
    })
    const r = await misst('kunde.ch', { lookup: oeffentlich, fetchImpl })
    if ('fehler' in r) throw new Error(r.fehler)
    expect(r.url).toBe('https://www.kunde.ch/')
    expect(r.befunde.find((b) => b.id === 'https')?.status).toBe('ok')
    const urls = (fetchImpl as unknown as ReturnType<typeof vi.fn>).mock.calls.map((c) => String(c[0]))
    expect(urls.slice(0, 3)).toEqual(['https://kunde.ch/', 'http://kunde.ch/', 'https://www.kunde.ch/'])
  })

  it('www nur über http', async () => {
    const fetchImpl = fetchVon({ 'http://www.kunde.ch/': { body: html } })
    const r = await misst('kunde.ch', { lookup: oeffentlich, fetchImpl })
    if ('fehler' in r) throw new Error(r.fehler)
    expect(r.url).toBe('http://www.kunde.ch/')
  })

  it('meldet Phasen und Befunde laufend: Startseite zuerst, PageSpeed zuletzt, Rückgabe unverändert', async () => {
    const fetchImpl = fetchVon({
      'https://kunde.ch/': { body: html },
      'http://kunde.ch/': { status: 301, headers: { location: 'https://kunde.ch/' } },
      'https://kunde.ch/robots.txt': { body: 'User-agent: *\nAllow: /' },
      'https://kunde.ch/sitemap.xml': { body: '<urlset></urlset>' },
    })
    const ereignisse: string[] = []
    const befunde: string[] = []
    const r = await misst('kunde.ch', {
      lookup: oeffentlich, fetchImpl, pagespeedKey: undefined,
      beiPhase: (p) => ereignisse.push(`phase:${p}`),
      beiBefund: (b) => { ereignisse.push(`befund:${b.id}`); befunde.push(b.id) },
    })
    if ('fehler' in r) throw new Error(r.fehler)
    expect(ereignisse[0]).toBe('phase:seite')
    // Die HTML-Befunde kommen direkt nach der Startseite, vor robots und Sitemap.
    const pos = (x: string) => ereignisse.indexOf(x)
    for (const id of ['title', 'description', 'h1', 'viewport', 'lang', 'canonical', 'indexierbar', 'schema', 'opengraph', 'altTexte']) {
      expect(pos(`befund:${id}`)).toBeGreaterThan(0)
      expect(pos(`befund:${id}`)).toBeLessThan(pos('befund:robots'))
    }
    expect(pos('befund:robots')).toBeLessThan(pos('befund:sitemap'))
    expect(pos('befund:https')).toBeGreaterThan(0)
    expect(ereignisse.slice(-2)).toEqual(['phase:pagespeed', 'befund:pagespeed'])
    expect(ereignisse.filter((e) => e === 'phase:pagespeed')).toHaveLength(1)
    // Jeder Befund genau einmal, und es sind dieselben wie in der Rückgabe.
    expect([...befunde].sort()).toEqual(r.befunde.map((b) => b.id).sort())
    expect(r.befunde.map((b) => b.id)[0]).toBe('https')
    expect(r.befunde.map((b) => b.id).at(-1)).toBe('pagespeed')
  })

  it('werfende Rückrufe stören die Messung nicht', async () => {
    const fetchImpl = fetchVon({ 'http://kunde.ch/': { body: html } })
    const r = await misst('kunde.ch', {
      lookup: oeffentlich, fetchImpl,
      beiPhase: () => { throw new Error('kaputt') },
      beiBefund: () => { throw new Error('kaputt') },
    })
    expect('fehler' in r).toBe(false)
  })

  it('tote Seite: keine Befunde gemeldet', async () => {
    const beiBefund = vi.fn()
    expect(await misst('kunde.ch', { lookup: oeffentlich, fetchImpl: fetchVon({}), beiBefund })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(beiBefund).not.toHaveBeenCalled()
  })

  it('private Adresse → PRIVATE_ADRESSE, ungültige Domain oder tote Seite → NICHT_ERREICHBAR', async () => {
    expect(await misst('intern.ch', { lookup: async () => ['192.168.1.1'], fetchImpl: fetchVon({}) })).toEqual({ fehler: 'PRIVATE_ADRESSE' })
    expect(await misst('kein domain', { lookup: oeffentlich, fetchImpl: fetchVon({}) })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(await misst('kunde.ch', { lookup: oeffentlich, fetchImpl: fetchVon({}) })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
  })
})

describe('Zeitbudget', () => {
  it('pagespeedZeit: höchstens 30 s, unter 5 s gar nicht, nie negativ', () => {
    expect(pagespeedZeit(60_000)).toBe(30_000)
    expect(pagespeedZeit(12_000)).toBe(12_000)
    expect(pagespeedZeit(5_000)).toBe(5_000)
    expect(pagespeedZeit(4_999)).toBeNull()
    expect(pagespeedZeit(-3_000)).toBeNull()
  })

  const html = '<html lang="de"><head><title>Kunde</title></head><body><h1>Hallo</h1></body></html>'
  const seiten = { 'https://kunde.ch/': { body: html }, 'http://kunde.ch/': { status: 301, headers: { location: 'https://kunde.ch/' } } }
  const psAufrufe = (f: typeof fetch) =>
    (f as unknown as ReturnType<typeof vi.fn>).mock.calls.filter(([u]) => String(u).startsWith('https://www.googleapis.com/'))

  it('wenig Zeit übrig: PageSpeed wird übersprungen und gilt als nicht gemessen', async () => {
    const fetchImpl = fetchVon(seiten)
    const uhr = 1_000_000
    const r = await misst('kunde.ch', { lookup: oeffentlich, fetchImpl, pagespeedKey: 'k', frist: uhr + 4_000, jetzt: () => uhr })
    if ('fehler' in r) throw new Error(r.fehler)
    expect(psAufrufe(fetchImpl)).toHaveLength(0)
    expect(r.pagespeed).toBeNull()
    expect(r.befunde.find((b) => b.id === 'pagespeed')?.status).toBe('unbekannt')
  })

  it('genug Zeit: PageSpeed wird gefragt', async () => {
    const fetchImpl = fetchVon(seiten)
    const uhr = 1_000_000
    await misst('kunde.ch', { lookup: oeffentlich, fetchImpl, pagespeedKey: 'k', frist: uhr + 40_000, jetzt: () => uhr })
    expect(psAufrufe(fetchImpl)).toHaveLength(1)
  })

  it('Frist abgelaufen: hängende Seite bricht ab statt 10 s zu warten', async () => {
    const fetchImpl = vi.fn((_u: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>((_, reject) => init?.signal?.addEventListener('abort', () => reject(new Error('abgebrochen')))),
    ) as unknown as typeof fetch
    const start = Date.now()
    expect(await misst('kunde.ch', { lookup: oeffentlich, fetchImpl, frist: Date.now() + 30 })).toEqual({ fehler: 'NICHT_ERREICHBAR' })
    expect(Date.now() - start).toBeLessThan(2000)
  })
})
