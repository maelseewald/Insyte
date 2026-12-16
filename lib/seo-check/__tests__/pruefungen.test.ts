import { describe, it, expect } from 'vitest'
import { pruefeHtml, pruefeRobots, pruefeSitemap, pruefeHttps, pruefePagespeed } from '../pruefungen'
import type { Befund, BefundId } from '../typen'

const gut = `<!doctype html><html lang="de-CH"><head>
<title>Webagentur Zürich für kleine Firmen und Vereine</title>
<meta name="description" content="${'Wir bauen Websites für Firmen in Zürich, die gefunden werden und Anfragen bringen. '.slice(0, 90)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://example.ch/">
<meta property="og:title" content="x"><meta property="og:image" content="/a.jpg">
<script type="application/ld+json">{"@type":"Organization"}</script>
</head><body><h1>Hallo</h1><img src="a.jpg" alt="Büro"></body></html>`

const hol = (html: string, id: BefundId): Befund =>
  pruefeHtml(html, 'https://example.ch/').find((b) => b.id === id)!

describe('pruefeHtml', () => {
  it('guter Fall: alles ok', () => {
    const b = pruefeHtml(gut, 'https://example.ch/')
    expect(b.map((x) => x.id).sort()).toEqual(
      ['title', 'description', 'h1', 'viewport', 'lang', 'canonical', 'indexierbar', 'schema', 'opengraph', 'altTexte'].sort(),
    )
    for (const x of b) expect(x.status, x.id).toBe('ok')
  })
  it('title', () => {
    expect(hol('<html><head></head></html>', 'title').status).toBe('fehler')
    const kurz = hol('<title>Kurz</title>', 'title')
    expect(kurz.status).toBe('warnung')
    expect(kurz.label).toBe('Seitentitel zu kurz (4 Zeichen)')
    const lang = hol(`<title>${'a'.repeat(78)}</title>`, 'title')
    expect(lang.status).toBe('warnung')
    expect(lang.label).toBe('Seitentitel zu lang (78 Zeichen)')
  })
  it('description', () => {
    const f = hol('<html></html>', 'description')
    expect(f.status).toBe('fehler')
    expect(f.label).toBe('Keine Meta-Beschreibung')
    expect(hol('<meta name="description" content="kurz">', 'description').status).toBe('warnung')
    expect(hol(`<meta name="description" content="${'a'.repeat(170)}">`, 'description').status).toBe('warnung')
  })
  it('h1', () => {
    expect(hol('<h1>a</h1>', 'h1').status).toBe('ok')
    expect(hol('<p>x</p>', 'h1').status).toBe('fehler')
    expect(hol('<h1>a</h1><h1>b</h1>', 'h1').status).toBe('warnung')
  })
  it('viewport, lang, canonical', () => {
    expect(hol('<html></html>', 'viewport').status).toBe('fehler')
    expect(hol('<html></html>', 'lang').status).toBe('warnung')
    expect(hol('<html></html>', 'canonical').status).toBe('warnung')
  })
  it('noindex in meta robots gibt indexierbar fehler', () => {
    const b = hol('<meta name="robots" content="noindex, follow">', 'indexierbar')
    expect(b.status).toBe('fehler')
    expect(hol('<html></html>', 'indexierbar').status).toBe('ok')
  })
  it('schema nennt die gefundenen Typen, auch aus @graph und Listen', () => {
    const ld = (json: string) => `<script type="application/ld+json">${json}</script>`
    expect(hol(ld('{"@type":"LocalBusiness"}'), 'schema')).toMatchObject({
      status: 'ok', label: 'Strukturierte Daten vorhanden (LocalBusiness)', wert: 'LocalBusiness',
    })
    const viele = ld('{"@context":"https://schema.org","@graph":[{"@type":"Organization"},{"@type":["WebSite","Thing"]}]}') +
      ld('[{"@type":"FAQPage"},{"@type":"Organization"}]')
    expect(hol(viele, 'schema')).toMatchObject({
      label: 'Strukturierte Daten vorhanden (Organization, WebSite, Thing, FAQPage)', wert: 'Organization, WebSite, Thing, FAQPage',
    })
    // Kaputtes JSON: vorhanden ist es trotzdem, nur ohne Typ.
    expect(hol(ld('{kaputt'), 'schema')).toMatchObject({ status: 'ok', label: 'Strukturierte Daten vorhanden', wert: 'ja' })
  })
  it('schema und opengraph', () => {
    expect(hol('<html></html>', 'schema').status).toBe('warnung')
    expect(hol('<html></html>', 'opengraph').status).toBe('warnung')
  })
  it('altTexte', () => {
    expect(hol('<p>x</p>', 'altTexte').status).toBe('ok')
    const img = (alt: boolean, n: number) => Array.from({ length: n }, () => `<img src="a.jpg"${alt ? ' alt="x"' : ''}>`).join('')
    expect(hol(img(true, 9) + img(false, 1), 'altTexte').status).toBe('ok')
    expect(hol(img(true, 6) + img(false, 4), 'altTexte').status).toBe('warnung')
    expect(hol(img(true, 2) + img(false, 8), 'altTexte').status).toBe('fehler')
  })
})

describe('echte Seiten', () => {
  it('Meta-Namen ohne Gross/Kleinschreibung', () => {
    expect(hol('<meta name="Description" content="' + 'a'.repeat(100) + '">', 'description').status).toBe('ok')
    expect(hol('<meta name="Viewport" content="width=device-width">', 'viewport').status).toBe('ok')
    expect(hol('<meta name="ROBOTS" content="NoIndex">', 'indexierbar').status).toBe('fehler')
    expect(hol('<meta name="GoogleBot" content="noindex">', 'indexierbar').status).toBe('fehler')
  })
  it('og per property oder name', () => {
    expect(hol('<meta property="og:title" content="a"><meta property="og:image" content="b">', 'opengraph').status).toBe('ok')
    expect(hol('<meta name="og:title" content="a"><meta name="OG:Image" content="b">', 'opengraph').status).toBe('ok')
  })
  it('robots none zählt als noindex', () => {
    expect(hol('<meta name="robots" content="none">', 'indexierbar').status).toBe('fehler')
  })
  it('keine Bilder', () => {
    const b = hol('<p>x</p>', 'altTexte')
    expect(b.status).toBe('ok')
    expect(b.label).toBe('Keine Bilder auf der Seite')
  })
  it('robots: aufeinanderfolgende User-agent bilden eine Gruppe', () => {
    expect(pruefeRobots('User-agent: *\nUser-agent: Bingbot\nDisallow: /', '/').status).toBe('fehler')
    expect(pruefeRobots('User-agent: Bingbot\nUser-agent: *\nDisallow: /', '/').status).toBe('fehler')
    expect(pruefeRobots('User-agent: *\nDisallow: /x\nUser-agent: Bingbot\nDisallow: /', '/').status).toBe('ok')
  })
})

describe('weitere Prüfungen', () => {
  it('robots', () => {
    expect(pruefeRobots(null, '/').status).toBe('warnung')
    expect(pruefeRobots('User-agent: *\nDisallow: /', '/').status).toBe('fehler')
    expect(pruefeRobots('User-agent: *\nDisallow: /admin', '/').status).toBe('ok')
    expect(pruefeRobots('User-agent: Googlebot\nDisallow: /\n\nUser-agent: *\nDisallow:', '/').status).toBe('ok')
  })
  it('sitemap', () => {
    expect(pruefeSitemap(true).status).toBe('ok')
    expect(pruefeSitemap(false).status).toBe('warnung')
  })
  it('https', () => {
    expect(pruefeHttps('https://a.ch/', true).status).toBe('ok')
    expect(pruefeHttps('https://a.ch/', false).status).toBe('warnung')
    expect(pruefeHttps('http://a.ch/', false).status).toBe('fehler')
  })
  it('pagespeed', () => {
    expect(pruefePagespeed(null).status).toBe('unbekannt')
    expect(pruefePagespeed({ score: 90, lcpMs: 1, cls: 0 }).status).toBe('ok')
    expect(pruefePagespeed({ score: 50, lcpMs: 1, cls: 0 }).status).toBe('warnung')
    expect(pruefePagespeed({ score: 49, lcpMs: 1, cls: 0 }).status).toBe('fehler')
  })
  it('Gewichte', () => {
    const g = Object.fromEntries(pruefeHtml(gut, 'https://example.ch/').map((b) => [b.id, b.gewicht]))
    expect(g).toMatchObject({ title: 3, indexierbar: 3, viewport: 3, description: 2, h1: 2, lang: 1, canonical: 1, schema: 1, opengraph: 1, altTexte: 1 })
    expect(pruefeHttps('https://a.ch/', true).gewicht).toBe(3)
    expect(pruefePagespeed(null).gewicht).toBe(3)
    expect(pruefeSitemap(true).gewicht).toBe(2)
    expect(pruefeRobots(null, '/').gewicht).toBe(2)
  })
  it('kein Label enthält Gedankenstriche', () => {
    const alle = [
      ...pruefeHtml(gut, 'https://example.ch/'), ...pruefeHtml('<html></html>', 'https://example.ch/'),
      pruefeRobots(null, '/'), pruefeRobots('User-agent: *\nDisallow: /', '/'), pruefeSitemap(false), pruefeHttps('http://a.ch', false),
      pruefePagespeed(null), pruefePagespeed({ score: 40, lcpMs: 3000, cls: 0.2 }),
    ]
    for (const b of alle) expect(b.label).not.toMatch(/[–—]/)
  })
})
