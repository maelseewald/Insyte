import { describe, it, expect } from 'vitest'
import { punktzahl, kurzbewertung } from '../punktzahl'
import type { Befund, BefundStatus } from '../typen'

const b = (id: Befund['id'], status: BefundStatus, gewicht: number): Befund => ({ id, status, label: id, wert: null, gewicht })

describe('punktzahl', () => {
  it('alles ok ergibt 100', () => {
    expect(punktzahl([b('title', 'ok', 3), b('h1', 'ok', 2), b('lang', 'ok', 1)])).toBe(100)
  })
  it('ignoriert unbekannt', () => {
    expect(punktzahl([b('title', 'ok', 3), b('pagespeed', 'unbekannt', 3)])).toBe(100)
  })
  it('warnung halb, fehler null', () => {
    expect(punktzahl([b('title', 'warnung', 2), b('h1', 'ok', 2)])).toBe(75)
    expect(punktzahl([b('title', 'fehler', 2), b('h1', 'ok', 2)])).toBe(50)
  })
  it('leer ergibt 0', () => {
    expect(punktzahl([])).toBe(0)
  })
})

describe('kurzbewertung', () => {
  const liste = [
    b('title', 'ok', 3), b('h1', 'fehler', 2), b('lang', 'fehler', 1), b('viewport', 'fehler', 3),
    b('schema', 'warnung', 1), b('canonical', 'warnung', 1), b('sitemap', 'warnung', 2), b('https', 'ok', 3),
    b('pagespeed', 'unbekannt', 3),
  ]
  it('höchstens 5, fehler zuerst, nach Gewicht', () => {
    const k = kurzbewertung(liste)
    expect(k).toHaveLength(5)
    expect(k.map((x) => x.id)).toEqual(['viewport', 'h1', 'lang', 'sitemap', 'schema'])
  })
  it('füllt mit ok auf und schliesst unbekannt aus', () => {
    const k = kurzbewertung([b('h1', 'fehler', 2), b('title', 'ok', 3), b('lang', 'ok', 1), b('pagespeed', 'unbekannt', 3)])
    expect(k.map((x) => x.id)).toEqual(['h1', 'title', 'lang'])
  })
})
