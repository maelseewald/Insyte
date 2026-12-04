import type { Metadata } from 'next'
import localFont from 'next/font/local'
import SmoothScroll from '@/components/layout/SmoothScroll'
import JsonLd from '@/components/ui/JsonLd'
import { firmenSchema, websiteSchema } from '@/lib/schema'
import { SITE_URL } from '@/lib/site'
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
  // Bewusst nicht «Webagentur Zürich»: Dieser Begriff gehört
  // /webagentur-zuerich (Keyword-Karte in docs/seo.md). Zielten beide
  // darauf, rankten sie gegeneinander.
  title: 'Websites und Software für KMU aus Zürich | Insyte',
  description:
    'Websites, Web-Apps und individuelle Software für KMU, aus Zürich und mit festem Ansprechpartner. Ab CHF 1\'500, Antwort innerhalb von 24 Stunden.',
  metadataBase: new URL(SITE_URL),
  openGraph: {
    // Bewusst nicht «Webagentur Zürich»: Dieser Begriff gehört
  // /webagentur-zuerich (Keyword-Karte in docs/seo.md). Zielten beide
  // darauf, rankten sie gegeneinander.
  title: 'Websites und Software für KMU aus Zürich | Insyte',
    description:
      'Websites, Web-Apps und individuelle Software für KMU, aus Zürich und mit festem Ansprechpartner. Ab CHF 1\'500, Antwort innerhalb von 24 Stunden.',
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
        <JsonLd daten={[firmenSchema(), websiteSchema()]} />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  )
}
