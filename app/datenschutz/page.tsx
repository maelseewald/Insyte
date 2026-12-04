import type { Metadata } from 'next'
import { url } from '@/lib/site'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import TextAbschnitt, { Fliesstext } from '@/components/bausteine/TextAbschnitt'

export const metadata: Metadata = {
  title: 'Datenschutzerklärung von Insyte',
  description: 'Datenschutzerklärung von Insyte: welche Daten die Website erhebt, wofür und wie lange.',
  // Eigener Canonical, sonst wird der der Startseite geerbt – und mit
  // ihm könnte das noindex unten auf die Startseite durchschlagen.
  alternates: { canonical: url('/datenschutz') },
  robots: { index: false, follow: true },
}

export default function Datenschutz() {
  return (
    <>
      <Navbar />
      <main>
        {/* „Datenschutzerklärung" ist ein langes, unteilbares Wort: der
            weiche Trennstrich erlaubt den Umbruch auf dem Handy, statt dass
            der Titel über den Rand läuft. */}
        <SeitenTitel
          eyebrow="Gemäss Schweizer Datenschutzgesetz (DSG)"
          titel={'Datenschutz­erklärung'}
          hintergrund="bg-sand"
        />

        <div className="bg-sand pt-10 pb-16 md:pb-24">
          <TextAbschnitt eyebrow="00" titel="Verantwortliche Person" klein>
            <Fliesstext>
              <p>
                Mael Seewald, Segantinistrasse 200, 8049 Zürich
                <br />
                <a href="mailto:info@insyte.ch">info@insyte.ch</a>
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={1} titel="Kontaktformular" klein>
            <Fliesstext>
              <p>
                Wenn du das Kontaktformular nutzt, werden folgende Daten erhoben:
                Name, E-Mail-Adresse und deine Nachricht. Diese Daten werden
                ausschliesslich zur Beantwortung deiner Anfrage verwendet und nicht
                an Dritte weitergegeben. Der E-Mail-Versand erfolgt über Resend
                (resend.com).
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={2} titel="Hosting" klein>
            <Fliesstext>
              <p>
                Diese Website wird über Vercel (vercel.com) gehostet. Vercel kann
                technische Zugriffsdaten (IP-Adresse, Zeitstempel) protokollieren.
                Weitere Informationen findest du in der Datenschutzerklärung von
                Vercel.
              </p>
            </Fliesstext>
          </TextAbschnitt>

          <TextAbschnitt nummer={3} titel="Deine Rechte" klein>
            <Fliesstext>
              <p>
                Du hast jederzeit das Recht auf Auskunft, Berichtigung oder Löschung
                deiner gespeicherten Daten. Schreib dazu an{' '}
                <a href="mailto:info@insyte.ch">info@insyte.ch</a>.
              </p>
              <p>Diese Erklärung gilt gemäss Schweizer Datenschutzgesetz (DSG).</p>
            </Fliesstext>
          </TextAbschnitt>
        </div>
      </main>
      <Footer />
    </>
  )
}
