import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/lib/seo-check/abruf', () => ({ misst: vi.fn() }))
import { misst } from '@/lib/seo-check/abruf'
import { POST } from '@/app/api/seo-check/route'
import { consentText } from '@/lib/seo-check/texte'

const facts = {
  geprueftAm: '2026-12-16', url: 'https://beispiel.ch', pagespeed: null,
  befunde: [{ id: 'https', status: 'ok', label: 'HTTPS', wert: null, gewicht: 10 }],
}
const anfrage = (body: unknown, ip = '203.0.113.7, 10.0.0.1') =>
  new Request('http://x/api/seo-check', {
    method: 'POST', headers: { 'x-forwarded-for': ip },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
const gueltig = { domain: 'https://www.beispiel.ch', email: '  Max@Beispiel.CH ' }
let fetchMock: ReturnType<typeof vi.fn>
const crmAntwort = (limit: string | Record<string, unknown>) => (url: string) =>
  Promise.resolve(url.endsWith('/limit')
    ? new Response(JSON.stringify(typeof limit === 'string' ? { status: limit } : limit), { status: 200 })
    : new Response(JSON.stringify({ id: 'x' }), { status: 201 }))

beforeEach(() => {
  vi.stubEnv('CRM_URL', 'https://crm.test')
  vi.stubEnv('CHECKER_TOKEN', 'tok')
  vi.stubEnv('CHECKER_SALT', 'salz')
  vi.mocked(misst).mockResolvedValue(facts as never)
  fetchMock = vi.fn(crmAntwort('OK'))
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks() })

describe('POST /api/seo-check', () => {
  it('ungültige Domain → 400', async () => {
    const res = await POST(anfrage({ domain: 'kein host', email: 'a@b.ch' }))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige Domain an.')
  })
  it('ungültiges JSON → 400 mit Domain-Text', async () => {
    const res = await POST(anfrage('{kaputt'))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige Domain an.')
  })
  it('ungültige E-Mail → 400', async () => {
    const res = await POST(anfrage({ domain: 'beispiel.ch', email: 'nope' }))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige E-Mail-Adresse an.')
  })
  it('LIMIT → 429, misst nicht aufgerufen', async () => {
    fetchMock.mockImplementation(crmAntwort('LIMIT'))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(429)
    expect((await res.json()).fehler).toBe('Du hast heute schon mehrere Checks gemacht. Versuch es morgen wieder.')
    expect(misst).not.toHaveBeenCalled()
  })
  it('nicht erreichbar → 422, nichts gespeichert; PRIVATE_ADRESSE gleich', async () => {
    for (const f of ['NICHT_ERREICHBAR', 'PRIVATE_ADRESSE']) {
      fetchMock.mockClear()
      vi.mocked(misst).mockResolvedValue({ fehler: f } as never)
      const res = await POST(anfrage(gueltig))
      expect(res.status).toBe(422)
      expect((await res.json()).fehler).toBe('Deine Website war für unsere Prüfung nicht erreichbar. Stimmt die Adresse?')
      expect(fetchMock.mock.calls.filter(([u]) => !String(u).endsWith('/limit'))).toHaveLength(0)
    }
  })
  it('CRM wirft beim Speichern → trotzdem 200 mit punktzahl', async () => {
    fetchMock.mockImplementation((u: string) =>
      u.endsWith('/limit') ? crmAntwort('OK')(u) : Promise.reject(new Error('down')))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(200)
    const j = await res.json()
    expect(typeof j.punktzahl).toBe('number')
    expect(Array.isArray(j.befunde)).toBe(true)
  })
  it('CRM erhält consentText wörtlich, bereinigte Daten und keine Klartext-IP', async () => {
    await POST(anfrage(gueltig))
    const [url, init] = fetchMock.mock.calls.find(([u]) => String(u) === 'https://crm.test/api/seo-checks')!
    expect(init.headers.authorization).toBe('Bearer tok')
    const body = JSON.parse(init.body)
    expect(body.consentText).toBe(consentText)
    expect(body.domain).toBe('beispiel.ch')
    expect(body.email).toBe('max@beispiel.ch')
    expect(body.ipHash).toMatch(/^[0-9a-f]{64}$/)
    for (const [u, i] of fetchMock.mock.calls) {
      expect(String(u) + String(i.body)).not.toContain('203.0.113.7')
    }
    expect(url).toBe('https://crm.test/api/seo-checks')
  })
  it('DUPLICATE → gespeicherte Bewertung vom CRM, misst nicht, kein Speichern', async () => {
    const befunde = [{ id: 'title', status: 'fehler', label: 'Kein Seitentitel', wert: null, gewicht: 3 }]
    fetchMock.mockImplementation(crmAntwort({ status: 'DUPLICATE', punktzahl: 41, befunde }))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ punktzahl: 41, befunde })
    expect(misst).not.toHaveBeenCalled()
    expect(fetchMock.mock.calls.map(([u]) => String(u))).toEqual(['https://crm.test/api/seo-checks/limit'])
  })
  it('DUPLICATE ohne gültige Bewertung gilt als CRM-Fehler', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    fetchMock.mockImplementation(crmAntwort({ status: 'DUPLICATE' }))
    expect((await POST(anfrage(gueltig))).status).toBe(503)
    expect(misst).not.toHaveBeenCalled()
  })
  it('TAGESLIMIT → 429 mit eigenem Text, misst nicht aufgerufen', async () => {
    fetchMock.mockImplementation(crmAntwort('TAGESLIMIT'))
    const res = await POST(anfrage(gueltig))
    expect(res.status).toBe(429)
    expect((await res.json()).fehler).toBe('Heute sind alle kostenlosen Checks vergeben. Versuch es morgen wieder.')
    expect(misst).not.toHaveBeenCalled()
  })
  it('E-Mail nach der gemeinsamen Regel: Umlaute vor dem @ abgelehnt, Domain als Punycode ans CRM', async () => {
    const abgelehnt = await POST(anfrage({ domain: 'beispiel.ch', email: 'jürg@muster.ch' }))
    expect(abgelehnt.status).toBe(400)
    expect((await abgelehnt.json()).fehler).toBe('Bitte gib eine gültige E-Mail-Adresse an.')
    expect((await POST(anfrage({ domain: 'beispiel.ch', email: 'a@b.c' }))).status).toBe(400)
    await POST(anfrage({ domain: 'beispiel.ch', email: 'Info@Müller.ch' }))
    const limitBody = JSON.parse(fetchMock.mock.calls.find(([u]) => String(u).endsWith('/limit'))![1].body)
    expect(limitBody.email).toBe('info@xn--mller-kva.ch')
    const [, init] = fetchMock.mock.calls.find(([u]) => String(u) === 'https://crm.test/api/seo-checks')!
    expect(JSON.parse(init.body).email).toBe('info@xn--mller-kva.ch')
  })
  describe('Zeitbudget 55 s', () => {
    const start = new Date('2026-12-16T10:00:00Z').getTime()
    beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(start) })
    afterEach(() => vi.useRealTimers())
    it('misst bekommt die Frist 55 s minus 8 s fürs Speichern', async () => {
      await POST(anfrage(gueltig))
      expect(vi.mocked(misst).mock.calls[0][1]).toMatchObject({ frist: start + 47_000 })
    })
    it('Speichern bekommt nur die Restzeit, höchstens 8 s', async () => {
      const timeout = vi.spyOn(AbortSignal, 'timeout')
      vi.mocked(misst).mockImplementation(async () => { vi.setSystemTime(start + 50_000); return facts as never })
      await POST(anfrage(gueltig))
      expect(timeout).toHaveBeenLastCalledWith(5_000)
      timeout.mockClear()
      vi.mocked(misst).mockImplementation(async () => { vi.setSystemTime(start + 1_000); return facts as never })
      await POST(anfrage(gueltig))
      expect(timeout).toHaveBeenLastCalledWith(8_000)
    })
    it('Budget aufgebraucht: kein Speichern, Besucher bekommt trotzdem sein Ergebnis', async () => {
      vi.mocked(misst).mockImplementation(async () => { vi.setSystemTime(start + 54_500); return facts as never })
      const res = await POST(anfrage(gueltig))
      expect(res.status).toBe(200)
      expect(fetchMock.mock.calls.map(([u]) => String(u))).toEqual(['https://crm.test/api/seo-checks/limit'])
    })
  })
  it('Limit-Check fällt aus (Entwicklung) → weiter messen', async () => {
    fetchMock.mockRejectedValue(new Error('down'))
    expect((await POST(anfrage(gueltig))).status).toBe(200)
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
    it('Speichern schlägt fehl → trotzdem 200', async () => {
      fetchMock.mockImplementation((u: string) =>
        u.endsWith('/limit') ? crmAntwort('OK')(u) : Promise.reject(new Error('down')))
      expect((await POST(anfrage(gueltig))).status).toBe(200)
    })
  })
  it('Body über 4096 Bytes → 413 vor dem Parsen', async () => {
    const res = await POST(anfrage('x'.repeat(5000)))
    expect(res.status).toBe(413)
    expect((await res.json()).fehler).toBe('Anfrage zu gross.')
  })
  it('content-length über 4096 → 413', async () => {
    const req = new Request('http://x/api/seo-check', {
      method: 'POST', headers: { 'content-length': '5000' }, body: '{}',
    })
    expect((await POST(req)).status).toBe(413)
  })
  it('zu lange E-Mail und zu lange Domain → 400', async () => {
    const email = await POST(anfrage({ domain: 'beispiel.ch', email: 'a'.repeat(250) + '@b.ch' }))
    expect(email.status).toBe(400)
    expect((await email.json()).fehler).toBe('Bitte gib eine gültige E-Mail-Adresse an.')
    const domain = await POST(anfrage({ domain: 'a'.repeat(254) + '.ch', email: 'a@b.ch' }))
    expect(domain.status).toBe(400)
    expect((await domain.json()).fehler).toBe('Bitte gib eine gültige Domain an.')
  })
})
