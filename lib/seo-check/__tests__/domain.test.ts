import { describe, expect, it } from 'vitest'
import { normalisiereDomain } from '../domain'

// Gleiche Fälle wie im CRM (tests/leads/domain.test.ts), damit beide Seiten gleich normalisieren.
describe('normalisiereDomain', () => {
  it.each([
    ['https://www.Muster.ch/kontakt', 'muster.ch'],
    [' muster.ch ', 'muster.ch'],
    ['muster.ch.', 'muster.ch'],
    ['sub.muster.ch', 'sub.muster.ch'],
    ['bäckerei-müller.ch', new URL('http://bäckerei-müller.ch').hostname],
  ])('normalisiert %s', (input, expected) => {
    expect(normalisiereDomain(input)).toBe(expected)
  })

  it.each(['muster', '', 'mailto:a@b.ch', 'a@b.ch', '   ', 'muster .ch', '127.0.0.1', '[::1]'])('lehnt %j ab', (input) => {
    expect(normalisiereDomain(input)).toBeNull()
  })
})
