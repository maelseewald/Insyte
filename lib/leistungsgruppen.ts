import { leistungBySlug, type Leistung } from '@/lib/leistungen'

/**
 * Die drei Kernleistungen, zu denen die fünf Leistungsseiten gehören.
 * Gemeinsame Quelle für /leistungen und die Startseite.
 * Fotos: dieselben wie im Kopf der jeweiligen Leistungsseite (`bild` in
 * lib/leistungen.ts), damit eine Leistung überall gleich aussieht.
 */

/** Die Leistung mit dem tiefsten Einstiegspreis. Ohne Preis zählt zuletzt. */
export function guenstigste(slugs: string[]): Leistung {
  const alle = slugs.map((slug) => leistungBySlug(slug)!)
  return alle.reduce((a, b) => {
    if (a.preisAb === null) return b
    if (b.preisAb === null) return a
    return b.preisAb < a.preisAb ? b : a
  })
}

export const LEISTUNGSGRUPPEN = [
  {
    id: 'bauen',
    bild: leistungBySlug('webdesign-zuerich')!.bild,
    detailSlugs: ['webdesign-zuerich', 'webentwicklung', 'individuelle-software'],
    title: 'Websites, Web-Apps & Software',
    description:
      'Vom Webauftritt über das Kundenportal bis zum internen Werkzeug. Individuell gebaut statt aus dem Baukasten, im Browser statt im App Store. Websites bilden den Einstieg, Anwendungen und Software liegen darüber.',
    features: [
      'Individuelles Design passend zu deiner Marke',
      'Optimiert für Mobilgeräte und Suchmaschinen',
      'Web-Apps und Portale ohne Installation',
      'Massgeschneiderte Lösung statt One-size-fits-all',
    ],
  },
  {
    id: 'seo',
    bild: leistungBySlug('seo-zuerich')!.bild,
    detailSlugs: ['seo-zuerich'],
    title: 'SEO',
    description:
      'Eine Website nützt wenig, wenn sie niemand sieht. Wir bringen die Technik in Ordnung und arbeiten an dem, was danach zählt.',
    features: [
      'Technische Analyse mit Aufwand pro Punkt',
      'Sitemap, Canonicals und strukturierte Daten',
      'Search Console und Google-Business-Profil',
      'Inhalte, die auf echte Suchbegriffe zielen',
    ],
  },
  {
    id: 'wartung',
    bild: leistungBySlug('wartung-support')!.bild,
    detailSlugs: ['wartung-support'],
    title: 'Hosting & Wartung',
    description:
      'Deine Website läuft. Aber wer kümmert sich um Hosting, Updates und Sicherheit? Wir übernehmen das, inklusive einer Stunde Arbeit im Monat.',
    features: [
      'Hosting und regelmässige Sicherheitsupdates',
      'Eine Stunde Arbeit pro Monat inklusive',
      'Automatische Backups und Monitoring',
      'Fester Ansprechpartner, wir kennen dein Projekt',
    ],
  },
]
