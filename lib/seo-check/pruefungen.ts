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

export function pruefeHtml(html: string, url: string): Befund[] {
  const root = parse(html)
  const metaInhalt = (selektor: string) => (root.querySelector(selektor)?.getAttribute('content') ?? '').trim()

  const title = (root.querySelector('title')?.text ?? '').trim()
  const titel = laenge('title', 'Seitentitel', title, 30, 65)

  const desc = metaInhalt('meta[name="description"]')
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

  const viewport = root.querySelector('meta[name="viewport"]')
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
  const sperren = ['robots', 'googlebot'].map((n) => metaInhalt(`meta[name="${n}"]`).toLowerCase())
  const noindex = sperren.some((s) => s.split(/[\s,]+/).includes('noindex'))
  const indexierbar = noindex
    ? befund('indexierbar', 'fehler', 'Seite für Google gesperrt (noindex)', 'noindex')
    : befund('indexierbar', 'ok', 'Seite darf in Google erscheinen', 'ja')

  const schema = root.querySelector('script[type="application/ld+json"]')
    ? befund('schema', 'ok', 'Strukturierte Daten vorhanden', 'ja')
    : befund('schema', 'warnung', 'Keine strukturierten Daten', null)

  const og = root.querySelector('meta[property="og:title"]') && root.querySelector('meta[property="og:image"]')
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
      ? befund('altTexte', 'ok', bilder.length === 0 ? 'Keine Bilder ohne Beschreibung' : `Bilder beschrieben (${prozent} %)`, prozent)
      : anteil >= 0.5
        ? befund('altTexte', 'warnung', `Bilder teilweise ohne Beschreibung (${prozent} % beschrieben)`, prozent)
        : befund('altTexte', 'fehler', `Die meisten Bilder ohne Beschreibung (${prozent} % beschrieben)`, prozent)

  void url // Die URL ist für spätere Prüfungen (z. B. relative Links) vorgesehen.
  return [titel, beschreibung, h1, viewport, sprache, canonical, indexierbar, schema, opengraph, altTexte]
}

// Liest nur die Regeln für alle Crawler («*») und nimmt die längste passende Regel, wie Google.
export function pruefeRobots(robotsTxt: string | null, pfad: string): Befund {
  if (robotsTxt === null) return befund('robots', 'warnung', 'Keine robots.txt gefunden', null)
  let fuerAlle = false
  let beste: { laenge: number; erlaubt: boolean } | null = null
  for (const zeile of robotsTxt.split(/\r?\n/)) {
    const [kopf, ...rest] = zeile.split('#')[0].split(':')
    const name = kopf.trim().toLowerCase()
    const wert = rest.join(':').trim()
    if (name === 'user-agent') fuerAlle = wert === '*'
    else if (fuerAlle && (name === 'disallow' || name === 'allow') && wert && pfad.startsWith(wert)) {
      const erlaubt = name === 'allow'
      if (!beste || wert.length > beste.laenge || (wert.length === beste.laenge && erlaubt)) beste = { laenge: wert.length, erlaubt }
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
