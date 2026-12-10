import type { Metadata } from 'next'
import { url, BUSINESS, ORGANISATION_ID, PERSON_ID } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Team from '@/components/sections/Team'
import JsonLd from '@/components/ui/JsonLd'
import { brotkrumenSchema } from '@/lib/schema'

export const metadata: Metadata = {
  title: 'Über uns: Mael Seewald, Gründer von Insyte',
  description:
    'Mael Seewald baut Websites und Software für KMU aus Zürich. Vom Erstgespräch bis zur Wartung derselbe Ansprechpartner, kein Callcenter.',
  alternates: { canonical: url('/team') },
  openGraph: {
    title: 'Über Insyte: Mael Seewald',
    description: 'Mael Seewald baut Websites und Software für KMU aus Zürich.',
    url: url('/team'),
    siteName: 'Insyte',
    locale: 'de_CH',
    type: 'website',
  },
}

/* Verknüpft die Person mit der Firma und umgekehrt: `worksFor` zeigt auf
   die Firma, `founder` im Root-Layout zeigt auf diese `@id`. Google braucht
   die Verbindung in beide Richtungen, um „Mael Seewald" und „Insyte" als
   zusammengehörige Entitäten zu führen statt als zwei zufällige Namen. */
const personSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Mael Seewald',
  jobTitle: 'Gründer & Entwickler',
  url: url('/team'),
  image: url('/portrait-mael.jpg'),
  worksFor: { '@id': ORGANISATION_ID },
  address: {
    '@type': 'PostalAddress',
    addressLocality: BUSINESS.city,
    addressCountry: BUSINESS.country,
  },
  sameAs: [
    'https://www.linkedin.com/in/maelseewald/',
    'https://github.com/maelseewald',
    'https://mael.5eewald.ch',
  ],
}

/* Weist /team als Profilseite der Person aus und hängt sie an die Website. */
const profilSchema = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': `${url('/team')}#profilepage`,
  url: url('/team'),
  name: 'Über Insyte: Mael Seewald',
  inLanguage: 'de-CH',
  isPartOf: { '@id': `${url()}/#website` },
  mainEntity: { '@id': PERSON_ID },
}

export default function TeamPage() {
  return (
    <>
      <Navbar />
      <JsonLd daten={[personSchema, profilSchema, brotkrumenSchema([{ name: 'Über uns', pfad: '/team' }])]} />
      <main>
        <Team />
      </main>
      <Footer />
    </>
  )
}
