import { SITE_URL, url } from '@/lib/site'
import type { Frage } from '@/lib/faq'

/**
 * Bausteine für strukturierte Daten (JSON-LD). Ausgegeben werden sie mit
 * `<JsonLd daten={[…]} />` aus components/ui/JsonLd.tsx.
 */

/**
 * Brotkrumen ab der Startseite. «Start» steht immer vorne, übergeben wird
 * nur der Rest, mit Pfaden relativ zur Domain.
 */
export function brotkrumenSchema(stufen: { name: string; pfad: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Start', item: SITE_URL }, ...stufen.map((s) => ({ name: s.name, item: url(s.pfad) }))].map(
      (stufe, i) => ({ '@type': 'ListItem', position: i + 1, ...stufe })
    ),
  }
}

/**
 * FAQ-Auszeichnung. Die Fragen müssen sichtbar auf der Seite stehen:
 * ausgezeichnete Antworten, die der Besucher nicht sieht, wertet Google als
 * Richtlinienverstoss.
 */
export function faqSchema(fragen: Frage[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: fragen.map((f) => ({
      '@type': 'Question',
      name: f.frage,
      acceptedAnswer: { '@type': 'Answer', text: f.antwort },
    })),
  }
}
