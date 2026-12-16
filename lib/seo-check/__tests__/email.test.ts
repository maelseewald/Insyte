import { describe, expect, it } from 'vitest'
import { normalisiereEmail } from '../email'

// Dieselben Fälle stehen im CRM (tests/seo-checks/email.test.ts): bei Änderungen beide nachführen.
describe('normalisiereEmail', () => {
  it.each([
    ['jürg@muster.ch', null],
    ['info@müller.ch', 'info@xn--mller-kva.ch'],
    ['a@b.c', null],
    ['x..y@muster.ch', null],
    ['.a@muster.ch', null],
    ['a.@muster.ch', null],
    ['Max.Muster@Firma.CH ', 'max.muster@firma.ch'],
    ['a@b@muster.ch', null],
    ['info.muster.ch', null],
    ['info@muster', null],
    ['info@-muster.ch', null],
    ['info@muster..ch', null],
    ['in fo@muster.ch', null],
    ["o'brien+test@muster.ch", "o'brien+test@muster.ch"],
    ['', null],
  ])('%j → %j', (eingabe, erwartet) => {
    expect(normalisiereEmail(eingabe)).toBe(erwartet)
  })

  it('höchstens 254 Zeichen', () => {
    const lokal = 'a'.repeat(254 - '@muster.ch'.length)
    expect(normalisiereEmail(`${lokal}@muster.ch`)).toBe(`${lokal}@muster.ch`)
    expect(normalisiereEmail(`a${lokal}@muster.ch`)).toBeNull()
  })
})
