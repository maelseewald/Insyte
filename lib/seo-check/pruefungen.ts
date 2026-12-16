import { parse } from 'node-html-parser'
import type { Befund, BefundId, BefundStatus, SeoFacts } from './typen'

// Gewichte: was Google und Besucher am stärksten spüren, zählt am meisten.
const GEWICHT: Record<BefundId, number> = {
  title: 3, indexierbar: 3, https: 3, viewport: 3, pagespeed: 3,
  description: 2, h1: 2, sitemap: 2, robots: 2,
  lang: 1, canonical: 1, schema: 1, opengraph: 1, altTexte: 1,
}

function befund(id: BefundId, status: BefundStatus, label: string, wert: string | number | null = null): Befund {
  return { id, status, label, wert, gewicht: GEWICHT[id] }
}

// Zu kurz oder zu lang ist nur eine Warnung, fehlen ist ein Fehler.
function laenge(id: BefundId, name: string, text: string, min: number, max: number): Befund {
  const n = text.length
  if (n === 0) return befund(id, 'fehler', `Kein ${name}`, null)
  if (n < min) return befund(id, 'warnung', `${name} zu kurz (${n} Zeichen)`, n)
  if (n > max) return befund(id, 'warnung', `${name} zu lang (${n} Zeichen)`, n)
  return befund(id, 'ok', `${name} passt (${n} Zeichen)`, n)
}

// Der Typ sagt mehr als «vorhanden»: Ein LocalBusiness hilft einer Firma in Zürich anders
// als ein blosses WebSite. Gelesen werden die obersten Objekte, Listen und @graph, nicht
// verschachtelte Angaben. Kaputtes JSON zählt als vorhanden, nur ohne Typ.
function schemaTypen(texte: string[]): string[] {
  const gefunden = new Set<string>()
  const sammle = (wert: unknown): void => {
    if (Array.isArray(wert)) return wert.forEach(sammle)
    if (!wert || typeof wert !== 'object') return
    const objekt = wert as Record<string, unknown>
    const typ = objekt['@type']
    for (const t of Array.isArray(typ) ? typ : [typ]) if (typeof t === 'string' && t.trim()) gefunden.add(t.trim())
    if (Array.isArray(objekt['@graph'])) objekt['@graph'].forEach(sammle)
  }
  for (const text of texte) {
    try {
      sammle(JSON.parse(text))
    } catch {
      // Ungültiges JSON-LD: kein Typ lesbar.
    }
  }
  return Array.from(gefunden)
}

export function pruefeHtml(html: string, _url: string): Befund[] {
  const root = parse(html)
  // Echte Seiten schreiben name="Description" oder name="ROBOTS": darum ohne Gross/Kleinschreibung vergleichen.
  // Open Graph steht je nach Seite in property= oder in name=.
  const metas = root.querySelectorAll('meta')
  const metaElement = (...schluessel: string[]) =>
    metas.find((m) =>
      ['name', 'property'].some((a) => schluessel.includes((m.getAttribute(a) ?? '').trim().toLowerCase())),
    )
  const metaInhalt = (...schluessel: string[]) => (metaElement(...schluessel)?.getAttribute('content') ?? '').trim()

  const title = (root.querySelector('title')?.text ?? '').trim()
  const titel = laenge('title', 'Seitentitel', title, 30, 65)

  const desc = metaInhalt('description')
  const beschreibung =
    desc.length === 0
      ? befund('description', 'fehler', 'Keine Meta-Beschreibung', null)
      : laenge('description', 'Meta-Beschreibung', desc, 70, 160)

  const anzahlH1 = root.querySelectorAll('h1').length
  const h1 =
    anzahlH1 === 1
      ? befund('h1', 'ok', 'Genau eine Hauptüberschrift', 1)
      : anzahlH1 === 0
        ? befund('h1', 'fehler', 'Keine Hauptüberschrift', 0)
        : befund('h1', 'warnung', `Mehrere Hauptüberschriften (${anzahlH1})`, anzahlH1)

  const viewport = metaElement('viewport')
    ? befund('viewport', 'ok', 'Handyansicht eingerichtet', 'ja')
    : befund('viewport', 'fehler', 'Keine Handyansicht eingerichtet', null)

  const lang = (root.querySelector('html')?.getAttribute('lang') ?? '').trim()
  const sprache = lang
    ? befund('lang', 'ok', `Sprache angegeben (${lang})`, lang)
    : befund('lang', 'warnung', 'Keine Sprache angegeben', null)

  const kanonisch = root.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim()
  const canonical = kanonisch
    ? befund('canonical', 'ok', 'Kanonische Adresse gesetzt', kanonisch)
    : befund('canonical', 'warnung', 'Keine kanonische Adresse', null)

  // Auch eine Regel nur für Googlebot kann die Seite aus der Suche nehmen.
  // «none» bedeutet noindex plus nofollow.
  const noindex = metas
    .filter((m) => ['robots', 'googlebot'].includes((m.getAttribute('name') ?? '').trim().toLowerCase()))
    .some((m) => (m.getAttribute('content') ?? '').toLowerCase().split(/[\s,]+/).some((w) => w === 'noindex' || w === 'none'))
  const indexierbar = noindex
    ? befund('indexierbar', 'fehler', 'Seite für Google gesperrt (noindex)', 'noindex')
    : befund('indexierbar', 'ok', 'Seite darf in Google erscheinen', 'ja')

  const ldSkripte = root.querySelectorAll('script[type="application/ld+json"]')
  // Die Typen stammen von fremden Seiten und landen im Kunden-PDF: höchstens fünf, kurz, ohne Gedankenstriche.
  const typen = schemaTypen(ldSkripte.map((s) => s.text))
    .map((t) => t.replace(/[–—]/g, '-').slice(0, 40))
    .slice(0, 5)
  const schema =
    ldSkripte.length === 0
      ? befund('schema', 'warnung', 'Keine strukturierten Daten', null)
      : typen.length === 0
        ? befund('schema', 'ok', 'Strukturierte Daten vorhanden', 'ja')
        : befund('schema', 'ok', `Strukturierte Daten vorhanden (${typen.join(', ')})`, typen.join(', '))

  const og = metaElement('og:title') && metaElement('og:image')
  const opengraph = og
    ? befund('opengraph', 'ok', 'Vorschau für soziale Medien vorhanden', 'ja')
    : befund('opengraph', 'warnung', 'Keine Vorschau für soziale Medien', null)

  // Leeres alt="" ist bewusst gesetzt (Dekor) und zählt als vorhanden, nur das fehlende Attribut zählt als Mangel.
  const bilder = root.querySelectorAll('img')
  const mit = bilder.filter((i) => i.hasAttribute('alt')).length
  const anteil = bilder.length === 0 ? 1 : mit / bilder.length
  const prozent = Math.round(anteil * 100)
  const altTexte =
    bilder.length === 0 || anteil >= 0.9
      ? befund('altTexte', 'ok', bilder.length === 0 ? 'Keine Bilder auf der Seite' : `Bilder beschrieben (${prozent} %)`, prozent)
      : anteil >= 0.5
        ? befund('altTexte', 'warnung', `Bilder teilweise ohne Beschreibung (${prozent} % beschrieben)`, prozent)
        : befund('altTexte', 'fehler', `Die meisten Bilder ohne Beschreibung (${prozent} % beschrieben)`, prozent)

  return [titel, beschreibung, h1, viewport, sprache, canonical, indexierbar, schema, opengraph, altTexte]
}

// Liest nur die Regeln für alle Crawler («*») und nimmt die längste passende Regel, wie Google.
// Bekannte Grenze: Platzhalter in Regeln (« * » und « $ ») werden nicht ausgewertet, nur Pfadanfänge.
export function pruefeRobots(robotsTxt: string | null, pfad: string): Befund {
  if (robotsTxt === null) return befund('robots', 'warnung', 'Keine robots.txt gefunden', null)
  let fuerAlle = false
  // Mehrere User-agent-Zeilen hintereinander bilden eine Gruppe (ODER); erst eine Regelzeile schliesst sie ab.
  let gruppeOffen = false
  let beste: { laenge: number; erlaubt: boolean } | null = null
  for (const zeile of robotsTxt.split(/\r?\n/)) {
    const [kopf, ...rest] = zeile.split('#')[0].split(':')
    const name = kopf.trim().toLowerCase()
    const wert = rest.join(':').trim()
    if (name === 'user-agent') {
      fuerAlle = gruppeOffen ? fuerAlle || wert === '*' : wert === '*'
      gruppeOffen = true
    } else if (name === 'disallow' || name === 'allow') {
      gruppeOffen = false
      if (fuerAlle && wert && pfad.startsWith(wert)) {
        const erlaubt = name === 'allow'
        if (!beste || wert.length > beste.laenge || (wert.length === beste.laenge && erlaubt)) beste = { laenge: wert.length, erlaubt }
      }
    }
  }
  return beste && !beste.erlaubt
    ? befund('robots', 'fehler', 'robots.txt sperrt die Startseite', 'gesperrt')
    : befund('robots', 'ok', 'robots.txt erlaubt Google den Zugriff', 'ok')
}

export function pruefeSitemap(gefunden: boolean): Befund {
  return gefunden
    ? befund('sitemap', 'ok', 'Sitemap vorhanden', 'ja')
    : befund('sitemap', 'warnung', 'Keine Sitemap gefunden', null)
}

export function pruefeHttps(endUrl: string, httpLeitetUm: boolean): Befund {
  if (!endUrl.startsWith('https://')) return befund('https', 'fehler', 'Seite nicht verschlüsselt (kein HTTPS)', 'http')
  return httpLeitetUm
    ? befund('https', 'ok', 'Verschlüsselt mit HTTPS', 'https')
    : befund('https', 'warnung', 'HTTPS vorhanden, aber die alte http-Adresse leitet nicht um', 'https')
}

export function pruefePagespeed(ps: SeoFacts['pagespeed']): Befund {
  if (!ps) return befund('pagespeed', 'unbekannt', 'Ladegeschwindigkeit nicht gemessen', null)
  const status: BefundStatus = ps.score >= 90 ? 'ok' : ps.score >= 50 ? 'warnung' : 'fehler'
  const text = status === 'ok' ? 'Schnell' : status === 'warnung' ? 'Mittelmässig schnell' : 'Langsam'
  return befund('pagespeed', status, `${text} auf dem Handy (${ps.score} von 100)`, ps.score)
}
