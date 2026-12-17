// Liest eine NDJSON-Antwort zeilenweise: jede Zeile ein JSON-Objekt. Ein Netzpaket kann
// mitten in einer Zeile enden, deshalb bleibt der angefangene Rest im Puffer, bis der
// Zeilenumbruch kommt. Leere Zeilen und kaputtes JSON werden übersprungen, damit eine
// einzelne fehlerhafte Zeile nicht den ganzen Fortschritt abbricht.
export async function* ndjsonZeilen<T>(body: ReadableStream<Uint8Array>): AsyncGenerator<T> {
  const leser = body.getReader()
  const dekodierer = new TextDecoder()
  let puffer = ''
  const parse = (zeile: string): T | null => {
    if (!zeile.trim()) return null
    try {
      return JSON.parse(zeile) as T
    } catch {
      return null
    }
  }
  let zuEnde = false
  try {
    while (true) {
      const { done, value } = await leser.read()
      if (done) {
        zuEnde = true
        break
      }
      puffer += dekodierer.decode(value, { stream: true })
      const teile = puffer.split('\n')
      puffer = teile.pop() ?? ''
      for (const teil of teile) {
        const objekt = parse(teil)
        if (objekt !== null) yield objekt
      }
    }
    puffer += dekodierer.decode()
    const letztes = parse(puffer)
    if (letztes !== null) yield letztes
  } finally {
    // Wer die Schleife früher verlässt (Fehler-Ereignis, Abbruch), beendet damit auch den
    // Stream, statt ihn offen zu lassen.
    if (!zuEnde) await leser.cancel().catch(() => {})
    leser.releaseLock()
  }
}
