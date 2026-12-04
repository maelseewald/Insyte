import { SITE_URL, url, BUSINESS, ORGANISATION_ID, PERSON_ID } from '@/lib/site'
import { leistungen, type Leistung } from '@/lib/leistungen'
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

/**
 * Firma als `ProfessionalService`, auf jeder Seite (app/layout.tsx).
 * Sagt Google explizit, was Insyte ist: ein Dienstleister mit Sitz in Zürich.
 * Ohne das muss die Suchmaschine den lokalen Bezug aus dem Fliesstext raten –
 * mit dem Markup ist er eine Tatsache. Dieselben Daten lesen auch die
 * KI-Suchen (AI Overviews, Perplexity), wenn sie Anbieter zusammenstellen.
 *
 * `@id` verankert die Firma als benannte Entität, auf die andere Schemata
 * (Person auf /team, Projekte) später verweisen können.
 */
export function firmenSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': ORGANISATION_ID,
    name: BUSINESS.name,
    legalName: BUSINESS.legalName,
    url: SITE_URL,
    email: BUSINESS.email,
    telephone: BUSINESS.phone,
    description:
      'Webagentur in Zürich für KMU in der ganzen Schweiz: Websites, Web-Apps, individuelle Software, Suchmaschinenoptimierung sowie Hosting und Wartung.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS.street,
      postalCode: BUSINESS.postalCode,
      addressLocality: BUSINESS.city,
      addressRegion: BUSINESS.region,
      addressCountry: BUSINESS.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS.latitude,
      longitude: BUSINESS.longitude,
    },
    // Einzugsgebiet von nah nach weit: Stadt, Kanton, Land. Für lokale
    // Suchen («Webagentur Zürich») zählt die Stadt.
    areaServed: [
      { '@type': 'City', name: 'Zürich' },
      { '@type': 'AdministrativeArea', name: 'Kanton Zürich' },
      { '@type': 'Country', name: 'Schweiz' },
    ],
    // Verweist auf die Person auf /team. Der Name steht trotzdem dabei, weil
    // die vollständige Beschreibung nur auf /team ausgegeben wird.
    founder: { '@type': 'Person', '@id': PERSON_ID, name: 'Mael Seewald' },
    knowsLanguage: ['de-CH', 'en'],
    /* Der Kartenlink verbindet die Adresse mit Google Maps. Ersetzt kein
       Business-Profil, hilft aber beim Abgleich der Angaben. */
    hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${BUSINESS.street}, ${BUSINESS.postalCode} ${BUSINESS.city}`,
    )}`,
    image: `${SITE_URL}/opengraph-image`,
    // Rasterbild: Google nimmt für das Logo kein SVG.
    logo: `${SITE_URL}/apple-icon.png`,
    priceRange: 'ab CHF 1500',
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [...BUSINESS.oeffnungszeiten.tage],
      opens: BUSINESS.oeffnungszeiten.von,
      closes: BUSINESS.oeffnungszeiten.bis,
    },
    sameAs: [...BUSINESS.sameAs],
    // Leistungen mit Adresse und Ab-Preis: verbindet die Firma im Datenmodell
    // mit den Leistungsseiten.
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Leistungen',
      itemListElement: leistungen.map((l) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: l.name, url: url(`/leistungen/${l.slug}`) },
        ...(preisSpezifikation(l) ? { priceSpecification: preisSpezifikation(l) } : {}),
      })),
    },
  }
}

/**
 * Preisangabe einer Leistung. Ab-Preis als `minPrice`; bei Monatspreisen
 * (Wartung) als `UnitPriceSpecification` mit monatlicher Abrechnung, sonst
 * läse Google CHF 50 als Einmalpreis. `null` ohne Einstiegspreis: Ein
 * Angebot ohne Betrag meldet Google als unvollständig.
 */
export function preisSpezifikation(l: Leistung) {
  if (l.preisAb === null) return null
  return l.preisEinheit === 'pro Monat'
    ? {
        '@type': 'UnitPriceSpecification',
        minPrice: l.preisAb,
        priceCurrency: 'CHF',
        billingDuration: 'P1M',
        unitText: 'pro Monat',
      }
    : { '@type': 'PriceSpecification', minPrice: l.preisAb, priceCurrency: 'CHF' }
}

/** Die Website als Ganzes, herausgegeben von der Firma (app/layout.tsx). */
export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: BUSINESS.name,
    inLanguage: 'de-CH',
    publisher: { '@id': ORGANISATION_ID },
  }
}
