import { describe, expect, it } from 'vitest'
import { messzeitText } from '../texte'

describe('messzeitText', () => {
  it('Winterzeit, gleicher Tag: heute, UTC plus eine Stunde', () => {
    expect(messzeitText('2026-12-16T10:05:00.000Z', new Date('2026-12-16T15:00:00.000Z'))).toBe('Gemessen heute um 11:05 Uhr')
  })
  it('Sommerzeit: UTC plus zwei Stunden, Mitternacht als 00:xx', () => {
    expect(messzeitText('2026-07-01T22:07:00.000Z', new Date('2026-07-02T08:00:00.000Z'))).toBe('Gemessen heute um 00:07 Uhr')
  })
  it('Messung vom Vortag (Zürcher Kalendertag) heisst gestern', () => {
    expect(messzeitText('2026-12-16T21:24:00.000Z', new Date('2026-12-17T09:00:00.000Z'))).toBe('Gemessen gestern um 22:24 Uhr')
  })
  it('ältere Messung mit Datum', () => {
    expect(messzeitText('2026-12-10T10:00:00.000Z', new Date('2026-12-17T09:00:00.000Z'))).toBe('Gemessen am 10.12.2026 um 11:00 Uhr')
  })
  it('ungültige Angabe ergibt null', () => {
    expect(messzeitText('kaputt')).toBeNull()
  })
})
