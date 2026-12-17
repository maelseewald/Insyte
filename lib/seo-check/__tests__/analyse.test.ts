import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/seo-check/analyse/route'
import { signiere } from '@/lib/seo-check/signatur'
import { consentText } from '@/lib/seo-check/texte'

const ID = 'ckabc123def456ghi789jkl0'
const anfrage = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('http://x/api/seo-check/analyse', {
    method: 'POST', headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
let fetchMock: ReturnType<typeof vi.fn>
const gueltig = () => ({ id: ID, signatur: signiere(ID), email: '  Max@Beispiel.CH ' })
const nichtVerfuegbar = 'Der SEO-Check ist gerade nicht verfügbar. Versuch es später wieder.'

beforeEach(() => {
  vi.stubEnv('CRM_URL', 'https://crm.test')
  vi.stubEnv('CHECKER_TOKEN', 'tok')
  vi.stubEnv('CHECKER_SALT', 'salz')
  fetchMock = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks() })

describe('POST /api/seo-check/analyse', () => {
  it('gültig → 200 { ok: true }, CRM bekommt E-Mail und consentText wörtlich', async () => {
    const res = await POST(anfrage(gueltig()))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ ok: true })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(`https://crm.test/api/seo-checks/${ID}/analyse`)
    expect(init.headers.authorization).toBe('Bearer tok')
    expect(JSON.parse(init.body)).toEqual({ email: 'max@beispiel.ch', consentText })
  })
  it('falsche Signatur → 403, CRM nicht gefragt', async () => {
    const res = await POST(anfrage({ ...gueltig(), signatur: 'a'.repeat(64) }))
    expect(res.status).toBe(403)
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('Signatur einer anderen Kennung → 403', async () => {
    const res = await POST(anfrage({ ...gueltig(), id: 'ckabc123def456ghi789jkl1' }))
    expect(res.status).toBe(403)
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it.each([
    ['zu kurz', 'abc'],
    ['Grossbuchstaben', 'CKABC123DEF456GHI789JKL0'],
    ['Pfad', '../../api/leads/abc1234567890123456'],
    ['keine Zeichenkette', 42],
  ])('Kennung %s → 403, CRM nicht gefragt', async (_n, id) => {
    const res = await POST(anfrage({ id, signatur: 'a'.repeat(64), email: 'a@b.ch' }))
    expect(res.status).toBe(403)
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('ungültige E-Mail → 400 mit bisherigem Text', async () => {
    const res = await POST(anfrage({ ...gueltig(), email: 'jürg@muster.ch' }))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige E-Mail-Adresse an.')
    expect(fetchMock).not.toHaveBeenCalled()
  })
  it('ungültiges JSON → 400', async () => {
    expect((await POST(anfrage('{kaputt'))).status).toBe(400)
  })
  it('Body über 4096 Bytes oder content-length zu gross → 413', async () => {
    const res = await POST(anfrage('x'.repeat(5000)))
    expect(res.status).toBe(413)
    expect((await res.json()).fehler).toBe('Anfrage zu gross.')
    expect((await POST(anfrage('{}', { 'content-length': '5000' }))).status).toBe(413)
  })
  it('CRM 409 → 409 schon angefordert', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ error: 'SCHON_ANGEFORDERT' }), { status: 409 }))
    const res = await POST(anfrage(gueltig()))
    expect(res.status).toBe(409)
    expect(await res.json()).toEqual({ fehler: 'Für diese Prüfung ist die Analyse schon angefordert.' })
  })
  it('CRM 404 → 403, verrät nicht, ob es die Kennung gibt', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 404 }))
    expect((await POST(anfrage(gueltig()))).status).toBe(403)
  })
  it('CRM 400 → 400 mit E-Mail-Text', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 400 }))
    const res = await POST(anfrage(gueltig()))
    expect(res.status).toBe(400)
    expect((await res.json()).fehler).toBe('Bitte gib eine gültige E-Mail-Adresse an.')
  })
  it.each([
    ['502', () => Promise.resolve(new Response('{}', { status: 502 }))],
    ['503', () => Promise.resolve(new Response('{}', { status: 503 }))],
    ['Timeout', () => Promise.reject(new DOMException('timeout', 'TimeoutError'))],
  ])('CRM %s → 503 (auch ausserhalb von Produktion)', async (_n, antwort) => {
    fetchMock.mockImplementation(antwort)
    const res = await POST(anfrage(gueltig()))
    expect(res.status).toBe(503)
    expect((await res.json()).fehler).toBe(nichtVerfuegbar)
  })
  describe('Produktion', () => {
    beforeEach(() => vi.stubEnv('NODE_ENV', 'production'))
    it.each([
      ['500', () => Promise.resolve(new Response('{}', { status: 500 }))],
      ['Timeout', () => Promise.reject(new DOMException('timeout', 'TimeoutError'))],
    ])('CRM %s → 503', async (_n, antwort) => {
      fetchMock.mockImplementation(antwort)
      const res = await POST(anfrage(gueltig()))
      expect(res.status).toBe(503)
      expect((await res.json()).fehler).toBe(nichtVerfuegbar)
    })
    it.each(['CRM_URL', 'CHECKER_TOKEN', 'CHECKER_SALT'])('%s fehlt → 503 ohne CRM-Aufruf', async (name) => {
      const body = gueltig()
      vi.stubEnv(name, '')
      const res = await POST(anfrage(body))
      expect(res.status).toBe(503)
      expect(fetchMock).not.toHaveBeenCalled()
    })
  })
})
