import { afterEach, describe, expect, it, vi } from 'vitest'
import { pruefeSignatur, signiere } from '../signatur'

afterEach(() => vi.unstubAllEnvs())

describe('Signatur', () => {
  it('Hin und zurück: eigene Signatur passt, als Hex', () => {
    vi.stubEnv('CHECKER_SALT', 'salz')
    const s = signiere('ckabc123def456ghi789jkl0')
    expect(s).toMatch(/^[0-9a-f]{64}$/)
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', s)).toBe(true)
  })
  it('andere Kennung, veränderte Signatur oder anderes Salt → falsch', () => {
    vi.stubEnv('CHECKER_SALT', 'salz')
    const s = signiere('ckabc123def456ghi789jkl0')
    expect(pruefeSignatur('ckabc123def456ghi789jkl1', s)).toBe(false)
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', (s[0] === 'a' ? 'b' : 'a') + s.slice(1))).toBe(false)
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', s.slice(0, 10))).toBe(false)
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', '')).toBe(false)
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', 'zz'.repeat(32))).toBe(false)
    vi.stubEnv('CHECKER_SALT', 'anderes')
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', s)).toBe(false)
  })
  it('Produktion ohne Salt: nie gültig, Signieren scheitert laut', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('CHECKER_SALT', '')
    expect(() => signiere('ckabc123def456ghi789jkl0')).toThrow()
    expect(pruefeSignatur('ckabc123def456ghi789jkl0', 'a'.repeat(64))).toBe(false)
  })
})
