import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import TextAbschnitt, { Fliesstext } from '@/components/bausteine/TextAbschnitt'

export const metadata: Metadata = {
  title: 'Impressum von Insyte',
  description: 'Impressum von Insyte, Webagentur in Zürich: Anbieter, Adresse und Kontakt.',
  // Eigener Canonical, sonst wird der der Startseite geerbt – und mit
  // ihm könnte das noindex unten auf die Startseite durchschlagen.
  alternates: { canonical: url('/impressum') },
  robots: { index: false, follow: true },
}

export default function Impressum() {
  return (
    <>
      <Navbar />
      <main>
        <SeitenTitel
          eyebrow="Angaben gemäss Art. 3 Abs. 1 lit. b UWG"
          titel="Impressum"
          hintergrund="bg-sand"
        />

        <div className="bg-sand pt-10 pb-16 md:pb-24">
          <TextAbschnitt nummer={1} titel="Kontaktadresse" klein>
            <Fliesstext>
              <p>
                <strong>Mael Seewald</strong>
                <br />
                Segantinistrasse 200
                <br />
                8049 Zürich
                <br />
                Schweiz
              </p>
              <p>
                <a href="mailto:info@insyte.ch">info@insyte.ch</a>
                <br />
                <a href="tel:+41782093113">078 209 31 13</a>
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={2} titel="Verantwortliche Person" klein>
            <Fliesstext>
              <p>
                «Insyte» ist die Bezeichnung, unter der Mael Seewald Web- und
                Softwareprojekte umsetzt. Dahinter steht keine Gesellschaft,
                sondern eine natürliche Person: Verantwortlich für diese Website
                und alle darüber angebotenen Leistungen ist Mael Seewald
                persönlich. Es besteht kein Eintrag im Handelsregister und keine
                Unternehmens-Identifikationsnummer (UID).
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={3} titel="Haftungsausschluss" klein>
            <Fliesstext>
              <p>
                Die Inhalte dieser Website werden mit Sorgfalt erstellt. Für ihre
                Richtigkeit, Vollständigkeit und Aktualität wird dennoch keine
                Gewähr übernommen. Haftungsansprüche gegen Mael Seewald für
                Schäden materieller oder immaterieller Art, die aus dem Zugriff
                auf diese Website, aus ihrer Nutzung oder Nichtnutzung oder aus
                technischen Störungen entstehen, sind ausgeschlossen. Inhalte
                können jederzeit und ohne Ankündigung geändert oder entfernt
                werden.
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={4} titel="Haftung für Links" klein>
            <Fliesstext>
              <p>
                Diese Website verweist an einzelnen Stellen auf Websites Dritter.
                Deren Inhalte liegen ausserhalb meines Einflussbereichs, weshalb
                dafür keine Verantwortung übernommen wird. Massgebend sind allein
                die Bedingungen der jeweiligen Anbieter; der Zugriff auf solche
                Seiten erfolgt auf eigene Verantwortung.
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={5} titel="Urheberrecht" klein>
            <Fliesstext>
              <p>
                Texte, Bilder, Grafiken, Quellcode und übrige Dateien auf dieser
                Website sind urheberrechtlich geschützt und gehören Mael Seewald,
                soweit nicht ausdrücklich eine andere Rechteinhaberin oder ein
                anderer Rechteinhaber genannt ist. Jede Verwendung ausserhalb der
                gesetzlich erlaubten Fälle (insbesondere Vervielfältigung,
                Bearbeitung und Weiterverbreitung) bedarf der vorgängigen
                schriftlichen Zustimmung.
              </p>
              <p>
                Fragen zu diesen Angaben? Schreib an{' '}
                <a href="mailto:info@insyte.ch">info@insyte.ch</a>.
              </p>
            </Fliesstext>
          </TextAbschnitt>
        </div>
      </main>
      <Footer />
    </>
  )
}
