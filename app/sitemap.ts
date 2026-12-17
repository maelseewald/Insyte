import type { MetadataRoute } from 'next'
import { url } from '@/lib/site'
import { projectsByNewest } from '@/lib/projects'
import { leistungSlugs } from '@/lib/leistungen'
import { standortSlugs } from '@/lib/standorte'
import { artikelNachDatum } from '@/lib/blog'

/**
 * Ohne Sitemap findet Google neue Seiten nur über interne Links – die
 * Projekt-Detailseiten hängen dafür zu tief. Die Liste wird aus
 * `lib/projects.ts` erzeugt, damit ein neues Projekt nicht an zwei Stellen
 * nachgetragen werden muss.
 */
/**
 * Letzte inhaltliche Änderung der festen Seiten. Bewusst kein `new Date()`:
 * Das wäre bei jedem Build ein neues Datum, und Google lernt, dem Feld
 * nicht zu trauen. Nach einer echten Textänderung hier nachführen.
 */
const STAND = new Date('2026-12-17')

export default function sitemap(): MetadataRoute.Sitemap {
  const seiten: Array<{
    pfad: string
    prioritaet: number
    frequenz: MetadataRoute.Sitemap[number]['changeFrequency']
  }> = [
    { pfad: '', prioritaet: 1, frequenz: 'monthly' },
    { pfad: '/leistungen', prioritaet: 0.9, frequenz: 'monthly' },
    { pfad: '/projekte', prioritaet: 0.9, frequenz: 'weekly' },
    { pfad: '/blog', prioritaet: 0.7, frequenz: 'weekly' },
    { pfad: '/team', prioritaet: 0.7, frequenz: 'yearly' },
    { pfad: '/kontakt', prioritaet: 0.8, frequenz: 'yearly' },
    { pfad: '/faq', prioritaet: 0.7, frequenz: 'monthly' },
    { pfad: '/seo-check', prioritaet: 0.7, frequenz: 'yearly' },
    // /impressum und /datenschutz fehlen hier bewusst: beide stehen auf
    // noindex. Eine Sitemap ist eine Aufforderung zum Indexieren – zusammen
    // mit noindex wäre das ein Widerspruch.
  ]

  const statisch = seiten.map((seite) => ({
    url: url(seite.pfad),
    lastModified: STAND,
    changeFrequency: seite.frequenz,
    priority: seite.prioritaet,
  }))

  // Landingpages auf oberster Ebene, hohe Priorität: Sie zielen direkt auf
  // die Suchbegriffe, für die gefunden werden soll.
  const standorte = standortSlugs().map((slug) => ({
    url: url(`/${slug}`),
    lastModified: STAND,
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }))

  const leistungen = leistungSlugs().map((slug) => ({
    url: url(`/leistungen/${slug}`),
    lastModified: STAND,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }))

  // `date` ist YYYY-MM; ohne Tag ist das kein gültiges Datum.
  const projekte = projectsByNewest.map((projekt) => ({
    url: url(`/projekte/${projekt.id}`),
    lastModified: new Date(`${projekt.date}-01`),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }))

  const blog = artikelNachDatum.map((a) => ({
    url: url(`/blog/${a.slug}`),
    lastModified: new Date(a.datum),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }))

  return [...statisch, ...standorte, ...leistungen, ...projekte, ...blog]
}
