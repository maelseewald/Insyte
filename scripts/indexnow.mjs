/**
 * Meldet alle URLs aus der Live-Sitemap an IndexNow (Bing, Yandex, Seznam,
 * Naver …). Die Suchmaschinen erfahren so sofort von neuen und geänderten
 * Seiten, statt auf den nächsten Crawl zu warten. Google nimmt nicht teil.
 *
 * Aufruf nach jedem Deploy, wenn die neue Fassung live ist:
 *   npm run indexnow
 *
 * Der Schlüssel ist öffentlich und kein Geheimnis: Die Datei
 * public/<schlüssel>.txt beweist nur, dass die Domain uns gehört.
 */

const HOST = 'insyte.ch'
const KEY = 'e00eb97bfbcf72348416a7fda852df01'
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`

// Erst prüfen, ob die Schlüsseldatei live ist. Ohne sie lehnt IndexNow ab.
const datei = await fetch(KEY_LOCATION)
if (!datei.ok || (await datei.text()).trim() !== KEY) {
  console.error(`Schlüsseldatei ${KEY_LOCATION} ist nicht live. Zuerst deployen.`)
  process.exit(1)
}

const sitemap = await (await fetch(`https://${HOST}/sitemap.xml`)).text()
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])

const antwort = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList }),
})

// 200: angenommen. 202: angenommen, Schlüssel wird noch geprüft.
if (antwort.status === 200 || antwort.status === 202) {
  console.log(`${urlList.length} URLs an IndexNow gemeldet (Status ${antwort.status}).`)
} else {
  console.error(`IndexNow hat abgelehnt: ${antwort.status} ${await antwort.text()}`)
  process.exit(1)
}
