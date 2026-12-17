import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/seo-check/abruf', () => ({ misst: vi.fn() }))
import { misst } from '@/lib/seo-check/abruf'
import { POST } from '@/app/api/seo-check/route'
import { pruefeSignatur } from '@/lib/seo-check/signatur'
import type { Befund, SeoFacts } from '@/lib/seo-check/typen'

const b = (id: Befund['id'], status: Befund['status'] = 'ok'): Befund => ({ id, status, label: id, wert: null, gewicht: 2 })
const befunde = [b('https'), b('title', 'fehler'), b('h1'), b('robots'), b('sitemap', 'warnung'), b('pagespeed', 'unbekannt')]
const facts: SeoFacts = { geprueftAm: '2026-12-17T10:00:00Z', url: 'https://beispiel.ch/', pagespeed: null, befunde }
const ID = 'ckabc123def456ghi789jkl0'

// misst-Attrappe, die wie die echte Messung laufend meldet.
const meldetUndLiefert = (ergebnis: unknown = facts) => async (_d: string, o: Parameters<typeof misst>[1] = {}) => {
  o.beiPhase?.('seite')
  for (const x of befunde.slice(0, -1)) o.beiBefund?.(x)
  o.beiPhase?.('pagespeed')
  o.beiBefund?.(befunde.at(-1)!)
  return ergebnis as never
}

const anfrage = (body: unknown, ip = '203.0.113.7, 10.0.0.1') =>
  new Request('http://x/api/seo-check', {
    method: 'POST', headers: { 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
const gueltig = { domain: 'https://www.beispiel.ch' }
type Ereignis = Record<string, unknown> & { typ: string }
const ereignisse = async (res: Response): Promise<Ereignis[]> =>
  (await res.text()).split('\n').filter(Boolean).map((z) => JSON.parse(z))

let fetchMock: ReturnType<typeof vi.fn>
const crmAntwort = (limit: string | Record<string, unknown>, anlage: () => Promise<Response> = () =>
  Promise.resolve(new Response(JSON.stringify({ id: ID }), { status: 201 }))) => (url: string) =>
  url.endsWith('/limit')
    ? Promise.resolve(new Response(JSON.stringify(typeof limit === 'string' ? { status: limit } : limit), { status: 200 }))
    : anlage()
const anlageAufrufe = () => fetchMock.mock.calls.filter(([u]) => String(u) === 'https://crm.test/api/seo-checks')

beforeEach(() => {
  vi.stubEnv('CRM_URL', 'https://crm.test')
  vi.stubEnv('CHECKER_TOKEN', 'tok')
  vi.stubEnv('CHECKER_SALT', 'salz')
  vi.mocked(misst).mockImplementation(meldetUndLiefert())
  fetchMock = vi.fn(crmAntwort('OK'))
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks() })

describe('POST /api/seo-check: Fehler vor dem Stream', () => {
  it('ungültige Domain → 400', async () => {
    const res = await POST(anfrage({ domain: 'kein host' }))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige Domain an.')
  })
  it('ungültiges JSON → 400 mit Domain-Text', async () => {
    const res = await POST(anfrage('{kaputt'))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige Domain an.')
  })
  it('keine E-Mail nötig', async () => {
    expect((await POST(anfrage({ domain: 'beispiel.ch' }))).status).toBe(200)
  })
  it('LIMIT → 429, misst nicht aufgerufen', async () => {
    fetchMock.mockImplementation(crmAntwort('LIMIT'))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(429)
    expect((await res.json()).fehler).toBe('Du hast heute schon mehrere Checks gemacht. Versuch es morgen wieder.')
    expect(misst).not.toHaveBeenCalled()
  })
  it('TAGESLIMIT → 429 mit eigenem Text, misst nicht aufgerufen', async () => {
    fetchMock.mockImplementation(crmAntwort('TAGESLIMIT'))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(429)
    expect((await res.json()).fehler).toBe('Heute sind alle kostenlosen Checks vergeben. Versuch es morgen wieder.')
    expect(misst).not.toHaveBeenCalled()
  })
  it('Limit-Abfrage: nur ipHash und Domain, keine Klartext-IP', async () => {
    await (await POST(anfrage(gueltig))).text()
    const [, init] = fetchMock.mock.calls.find(([u]) => String(u).endsWith('/limit'))!
    const body = JSON.parse(init.body)
    expect(Object.keys(body).sort()).toEqual(['domain', 'ipHash'])
    expect(body.domain).toBe('beispiel.ch')
    expect(body.ipHash).toMatch(/^[0-9a-f]{64}$/)
    for (const [u, i] of fetchMock.mock.calls) expect(String(u) + String(i.body)).not.toContain('203.0.113.7')
  })
  it('Body über 4096 Bytes → 413 vor dem Parsen', async () => {
    const res = await POST(anfrage('x'.repeat(5000)))
    expect(res.status).toBe(413)
    expect((await res.json()).fehler).toBe('Anfrage zu gross.')
  })
  it('content-length über 4096 → 413', async () => {
    const req = new Request('http://x/api/seo-check', { method: 'POST', headers: { 'content-length': '5000' }, body: '{}' })
    expect((await POST(req)).status).toBe(413)
  })
  it('zu lange Domain → 400', async () => {
    const res = await POST(anfrage({ domain: 'a'.repeat(254) + '.ch' }))
    expect(res.status).toBe(400)
  })
  it('DUPLICATE ohne gültige Messwerte gilt als CRM-Fehler', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    fetchMock.mockImplementation(crmAntwort({ status: 'DUPLICATE', score: 40 }))
    expect((await POST(anfrage(gueltig))).status).toBe(503)
    expect(misst).not.toHaveBeenCalled()
  })
})

describe('POST /api/seo-check: Stream', () => {
  it('NDJSON mit Phasen, Befunden in Messreihenfolge, PageSpeed zuletzt, dann ergebnis', async () => {
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('application/x-ndjson; charset=utf-8')
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(res.headers.get('x-accel-buffering')).toBe('no')
    const e = await ereignisse(res)
    expect(e.map((x) => (x.typ === 'befund' ? `befund:${(x.befund as Befund).id}` : x.typ === 'phase' ? `phase:${x.phase}` : x.typ))).toEqual([
      'phase:seite', 'befund:https', 'befund:title', 'befund:h1', 'befund:robots', 'befund:sitemap',
      'phase:pagespeed', 'befund:pagespeed', 'ergebnis',
    ])
    const ergebnis = e.at(-1)!
    expect(ergebnis.befunde).toEqual(befunde)
    expect(typeof ergebnis.punktzahl).toBe('number')
    expect(ergebnis.id).toBe(ID)
    // Frisch gemessen: gemessenAm gibt es nur bei Duplikaten.
    expect(ergebnis).not.toHaveProperty('gemessenAm')
    expect(pruefeSignatur(ID, ergebnis.signatur as string)).toBe(true)
  })
  it('speichert vor dem ergebnis: Domain, ipHash, Punktzahl, Messwerte, ohne E-Mail und kopie', async () => {
    const e = await ereignisse(await POST(anfrage(gueltig)))
    expect(anlageAufrufe()).toHaveLength(1)
    const [, init] = anlageAufrufe()[0]
    expect(init.headers.authorization).toBe('Bearer tok')
    const body = JSON.parse(init.body)
    expect(Object.keys(body).sort()).toEqual(['domain', 'facts', 'ipHash', 'score'])
    expect(body.facts).toEqual(facts)
    expect(body.score).toBe(e.at(-1)!.punktzahl)
  })
  it('misst bekommt Frist und Rückrufe', async () => {
    await (await POST(anfrage(gueltig))).text()
    const o = vi.mocked(misst).mock.calls[0][1]!
    expect(typeof o.frist).toBe('number')
    expect(typeof o.beiBefund).toBe('function')
    expect(typeof o.beiPhase).toBe('function')
  })
  it.each(['NICHT_ERREICHBAR', 'PRIVATE_ADRESSE'])('%s → ein fehler-Ereignis mit demselben Text, nichts gespeichert', async (f) => {
    vi.mocked(misst).mockImplementation(async (_d, o) => { o?.beiPhase?.('seite'); return { fehler: f } as never })
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(200)
    const e = await ereignisse(res)
    expect(e.filter((x) => x.typ === 'fehler')).toEqual([
      { typ: 'fehler', fehler: 'Deine Website war für unsere Prüfung nicht erreichbar. Stimmt die Adresse?' },
    ])
    expect(e.at(-1)!.typ).toBe('fehler')
    expect(e.some((x) => x.typ === 'ergebnis')).toBe(false)
    expect(anlageAufrufe()).toHaveLength(0)
  })
  it('misst wirft → fehler-Ereignis, Stream endet sauber', async () => {
    vi.mocked(misst).mockRejectedValue(new Error('boom'))
    const e = await ereignisse(await POST(anfrage(gueltig)))
    expect(e.at(-1)!.typ).toBe('fehler')
    expect(anlageAufrufe()).toHaveLength(0)
  })
  it('Speichern scheitert → ergebnis trotzdem, id und signatur null', async () => {
    for (const anlage of [
      () => Promise.reject(new Error('down')),
      () => Promise.resolve(new Response('{}', { status: 500 })),
      () => Promise.resolve(new Response(JSON.stringify({ error: 'LIMIT' }), { status: 429 })),
      () => Promise.resolve(new Response(JSON.stringify({ id: 'Kaputt/../x' }), { status: 201 })),
    ]) {
      fetchMock.mockImplementation(crmAntwort('OK', anlage))
      const e = await ereignisse(await POST(anfrage(gueltig)))
      const ergebnis = e.at(-1)!
      expect(ergebnis.typ).toBe('ergebnis')
      expect(ergebnis.id).toBeNull()
      expect(ergebnis.signatur).toBeNull()
      expect(ergebnis.befunde).toEqual(befunde)
    }
  })
  it('DUPLICATE → gespeicherte Befunde als Ereignisse, keine Messung, Anlage mit kopie, dann ergebnis', async () => {
    fetchMock.mockImplementation(crmAntwort({ status: 'DUPLICATE', score: 41, facts }))
    const e = await ereignisse(await POST(anfrage(gueltig)))
    expect(misst).not.toHaveBeenCalled()
    expect(e.filter((x) => x.typ === 'befund').map((x) => x.befund)).toEqual(befunde)
    const ergebnis = e.at(-1)!
    expect(ergebnis).toMatchObject({ typ: 'ergebnis', punktzahl: 41, befunde, id: ID })
    expect(pruefeSignatur(ID, ergebnis.signatur as string)).toBe(true)
    // PageSpeed-Phase steht vor dem PageSpeed-Befund, auch beim Duplikat.
    const namen = e.map((x) => (x.typ === 'befund' ? (x.befund as Befund).id : x.typ === 'phase' ? `phase:${x.phase}` : x.typ))
    expect(namen.indexOf('phase:pagespeed')).toBe(namen.indexOf('pagespeed') - 1)
    expect(ergebnis.gemessenAm).toBe(facts.geprueftAm)
    expect(anlageAufrufe()).toHaveLength(1)
    const body = JSON.parse(anlageAufrufe()[0][1].body)
    expect(body).toMatchObject({ domain: 'beispiel.ch', score: 41, facts, kopie: true })
  })
  it('Entwicklung ohne CRM: misst, ergebnis ohne id', async () => {
    vi.stubEnv('CRM_URL', '')
    const e = await ereignisse(await POST(anfrage(gueltig)))
    expect(e.at(-1)).toMatchObject({ typ: 'ergebnis', id: null, signatur: null })
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('Limit-Check fällt aus (Entwicklung) → weiter messen', async () => {
    fetchMock.mockRejectedValue(new Error('down'))
    const e = await ereignisse(await POST(anfrage(gueltig)))
    expect(e.at(-1)).toMatchObject({ typ: 'ergebnis', id: null })
  })
})

describe('Besucher bricht ab', () => {
  it('Stream früh abbrechen: kein Fehler, nach dem Abbruch wird nichts mehr gesendet, Messung läuft fertig', async () => {
    let weiter!: () => void
    const wartet = new Promise<void>((r) => { weiter = r })
    let nachAbbruch: unknown = 'nicht gelaufen'
    vi.mocked(misst).mockImplementation(async (_d, o = {}) => {
      o.beiPhase?.('seite')
      await wartet
      // Läuft nach dem Abbruch: darf weder werfen noch in den geschlossenen Stream schreiben.
      try {
        o.beiBefund?.(befunde[0])
        o.beiPhase?.('pagespeed')
        nachAbbruch = 'ok'
      } catch (e) {
        nachAbbruch = e
      }
      return facts as never
    })
    const unbehandelt = vi.fn()
    process.on('unhandledRejection', unbehandelt)
    const res = await POST(anfrage(gueltig))
    const leser = res.body!.getReader()
    await leser.read() // erstes Ereignis (Phase) kommt an
    await leser.cancel()
    weiter()
    await new Promise((r) => setTimeout(r, 50))
    process.off('unhandledRejection', unbehandelt)
    expect(nachAbbruch).toBe('ok')
    expect(unbehandelt).not.toHaveBeenCalled()
    // Gespeichert wird trotzdem: Der Eintrag ist im CRM, auch wenn der Besucher weg ist.
    expect(anlageAufrufe()).toHaveLength(1)
  })
})

describe('Zeitbudget 55 s', () => {
  const start = new Date('2026-12-17T10:00:00Z').getTime()
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(start) })
  afterEach(() => vi.useRealTimers())
  it('misst bekommt die Frist 55 s minus 8 s fürs Speichern', async () => {
    await (await POST(anfrage(gueltig))).text()
    expect(vi.mocked(misst).mock.calls[0][1]).toMatchObject({ frist: start + 47_000 })
  })
  it('Speichern bekommt nur die Restzeit, höchstens 8 s', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    vi.mocked(misst).mockImplementation(async () => { vi.setSystemTime(start + 50_000); return facts as never })
    await (await POST(anfrage(gueltig))).text()
    expect(timeout).toHaveBeenLastCalledWith(5_000)
    timeout.mockClear()
    vi.mocked(misst).mockImplementation(async () => { vi.setSystemTime(start + 1_000); return facts as never })
    await (await POST(anfrage(gueltig))).text()
    expect(timeout).toHaveBeenLastCalledWith(8_000)
  })
  it('Budget aufgebraucht: kein Speichern, ergebnis ohne id', async () => {
    vi.mocked(misst).mockImplementation(async () => { vi.setSystemTime(start + 54_500); return facts as never })
    const e = await ereignisse(await POST(anfrage(gueltig)))
    expect(e.at(-1)).toMatchObject({ typ: 'ergebnis', id: null, signatur: null })
    expect(anlageAufrufe()).toHaveLength(0)
  })
})

describe('Produktion', () => {
  const nichtVerfuegbar = 'Der SEO-Check ist gerade nicht verfügbar. Versuch es später wieder.'
  beforeEach(() => vi.stubEnv('NODE_ENV', 'production'))
  it('401 vom Limit-Endpunkt → 503, misst nicht aufgerufen', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 401 }))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(503)
    expect((await res.json()).fehler).toBe(nichtVerfuegbar)
    expect(misst).not.toHaveBeenCalled()
  })
  it('CRM 5xx beim Limit → 503, misst nicht aufgerufen', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 502 }))
    expect((await POST(anfrage(gueltig))).status).toBe(503)
    expect(misst).not.toHaveBeenCalled()
  })
  it('Timeout → 503', async () => {
    fetchMock.mockRejectedValue(new DOMException('timeout', 'TimeoutError'))
    expect((await POST(anfrage(gueltig))).status).toBe(503)
    expect(misst).not.toHaveBeenCalled()
  })
  it.each(['CRM_URL', 'CHECKER_TOKEN', 'CHECKER_SALT'])('%s fehlt → 503 ohne Messung', async (name) => {
    vi.stubEnv(name, '')
    expect((await POST(anfrage(gueltig))).status).toBe(503)
    expect(misst).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('Speichern schlägt fehl → trotzdem ergebnis', async () => {
    fetchMock.mockImplementation(crmAntwort('OK', () => Promise.reject(new Error('down'))))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(200)
    expect((await ereignisse(res)).at(-1)).toMatchObject({ typ: 'ergebnis', id: null })
  })
})
