import { describe, expect, it } from 'vitest'
import { ndjsonZeilen } from '../ndjson'
import { urteil } from '../texte'

const stromAus = (teile: string[]) => {
  const k = new TextEncoder()
  return new ReadableStream<Uint8Array>({
    start(c) {
      teile.forEach((t) => c.enqueue(k.encode(t)))
      c.close()
    },
  })
}

const sammle = async (teile: string[]) => {
  const alle: unknown[] = []
  for await (const z of ndjsonZeilen(stromAus(teile))) alle.push(z)
  return alle
}

describe('ndjsonZeilen', () => {
  it('setzt Zeilen zusammen, die über mehrere Pakete verteilt sind', async () => {
    expect(await sammle(['{"a":', '1}\n{"b"', ':2}\n'])).toEqual([{ a: 1 }, { b: 2 }])
  })
  it('liest die letzte Zeile auch ohne Zeilenumbruch', async () => {
    expect(await sammle(['{"a":1}\n{"b":2}'])).toEqual([{ a: 1 }, { b: 2 }])
  })
  it('überspringt leere und kaputte Zeilen', async () => {
    expect(await sammle(['\n{kaputt\n{"a":1}\n\n'])).toEqual([{ a: 1 }])
  })
  it('liest Umlaute, die mitten im Zeichen getrennt sind', async () => {
    const bytes = new TextEncoder().encode('{"t":"ü"}\n')
    const strom = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(bytes.slice(0, 7))
        c.enqueue(bytes.slice(7))
        c.close()
      },
    })
    const alle: unknown[] = []
    for await (const z of ndjsonZeilen(strom)) alle.push(z)
    expect(alle).toEqual([{ t: 'ü' }])
  })
})

describe('urteil', () => {
  it('ordnet die Punktzahl einer Stufe zu', () => {
    expect(urteil(95)).toBe(urteil(90))
    expect(urteil(89)).toBe(urteil(60))
    expect(urteil(59)).not.toBe(urteil(60))
    expect(urteil(0)).toBe(urteil(59))
  })
})

describe('ndjsonZeilen: frühes Verlassen', () => {
  it('beendet den Stream, wenn die Schleife vorzeitig verlassen wird', async () => {
    const k = new TextEncoder()
    let abgebrochen = false
    const strom = new ReadableStream<Uint8Array>({
      start(c) {
        c.enqueue(k.encode('{"a":1}\n{"a":2}\n'))
      },
      cancel() {
        abgebrochen = true
      },
    })
    for await (const z of ndjsonZeilen(strom)) {
      expect(z).toEqual({ a: 1 })
      break
    }
    expect(abgebrochen).toBe(true)
  })
})
