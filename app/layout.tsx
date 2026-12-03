import type { Metadata } from 'next'
import localFont from 'next/font/local'
import SmoothScroll from '@/components/layout/SmoothScroll'
import { SITE_URL, BUSINESS, ORGANISATION_ID, PERSON_ID } from '@/lib/site'
import './globals.css'

/* Schriften liegen lokal in app/fonts (lateinischer Zeichensatz von Google
   Fonts, variable Dateien: eine Datei deckt alle Schnitte ab). Über
   next/font/google wäre der Build von Google abhängig: Next.js 14 fragt mit
   einer alten Browserkennung an und bekommt seit Ende 2026 Links ohne
   Dateiendung zurück, daran bricht der Build ab. */
const interTight = localFont({
  src: './fonts/InterTight-latin.woff2',
  weight: '100 900',
  variable: '--font-display',
  display: 'swap',
})

const inter = localFont({
  src: './fonts/Inter-latin.woff2',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = localFont({
  src: './fonts/JetBrainsMono-latin.woff2',
  weight: '100 800',
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Webagentur Zürich: Websites, Software und SEO | Insyte',
  description:
    'Insyte ist eine Webagentur aus Zürich für moderne Websites, Webentwicklung und individuelle Softwarelösungen für KMU, Vereine und Unternehmen in der ganzen Schweiz.',
  metadataBase: new URL(SITE_URL),
  openGraph: {
    title: 'Webagentur Zürich: Websites, Software und SEO | Insyte',
    description:
      'Insyte ist eine Webagentur aus Zürich für moderne Websites, Webentwicklung und individuelle Softwarelösungen für KMU, Vereine und Unternehmen.',
    url: SITE_URL,
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
  alternates: { canonical: SITE_URL },
  // Kein `robots` hier: Indexieren ist ohnehin der Standard, das Tag war
  // wirkungslos. Schlimmer noch, es wurde an die 404-Seite vererbt und stand
  // dort im Widerspruch zu dem `noindex`, das Next.js dafür selbst setzt.
  // Seiten, die nicht indexiert werden sollen (Impressum, Datenschutz),
  // setzen ihr `robots` weiterhin selbst.
}

/**
 * Sagt Google explizit, was Insyte ist: ein Dienstleister mit Sitz in Zürich.
 * Ohne das muss die Suchmaschine den lokalen Bezug aus dem Fliesstext raten –
 * mit dem Markup ist er eine Tatsache. Dieselben Daten lesen auch die
 * KI-Suchen (AI Overviews, Perplexity), wenn sie Anbieter zusammenstellen.
 *
 * `@id` verankert die Firma als benannte Entität, auf die andere Schemata
 * (Person auf /team, Projekte) später verweisen können.
 */
const organizationSchema = {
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
  areaServed: { '@type': 'Country', name: 'Schweiz' },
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
  logo: `${SITE_URL}/icon.svg`,
  priceRange: 'ab CHF 1500',
  sameAs: [...BUSINESS.sameAs],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    /* `de-CH` statt `de`: präzisiert die Zielregion und stimmt mit dem
       `og:locale` (de_CH) überein, das ohnehin schon gesetzt war. */
    <html
      lang="de-CH"
      className={`${interTight.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-svh flex-col bg-sand text-erde font-sans antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema),
          }}
        />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  )
}
