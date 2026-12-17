import { describe, expect, it } from 'vitest'
import { messzeitText } from '../texte'

describe('messzeitText', () => {
  it('Winterzeit: UTC plus eine Stunde', () => {
    expect(messzeitText('2026-12-16T10:05:00.000Z')).toBe('Gemessen um 11:05 Uhr')
  })
  it('Sommerzeit: UTC plus zwei Stunden, Mitternacht als 00:xx', () => {
    expect(messzeitText('2026-07-01T22:07:00.000Z')).toBe('Gemessen um 00:07 Uhr')
  })
  it('ungültige Angabe ergibt null', () => {
    expect(messzeitText('kaputt')).toBeNull()
  })
})
