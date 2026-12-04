import Image from 'next/image'
import Link from 'next/link'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import Abschluss from '@/components/bausteine/Abschluss'
import TextAbschnitt, { Fliesstext } from '@/components/bausteine/TextAbschnitt'


function LinkedInIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function GithubIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.36-3.37-1.36-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.36 9.36 0 0 1 2.5-.34c.85 0 1.71.12 2.5.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

function GlobeIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
    </svg>
  )
}

const LINKS = [
  { href: 'https://www.linkedin.com/in/maelseewald/', text: 'LinkedIn', icon: <LinkedInIcon /> },
  { href: 'https://github.com/maelseewald', text: 'GitHub', icon: <GithubIcon /> },
  { href: 'https://mael.5eewald.ch', text: 'Portfolio', icon: <GlobeIcon /> },
]

/** Was Mael bei Insyte übernimmt: entspricht den Leistungen. */
const AUFGABEN = [
  'Erstgespräch und Beratung',
  'Konzept und Struktur',
  'Design',
  'Entwicklung von Websites, Web-Apps und Software',
  'Suchmaschinenoptimierung',
  'Hosting, Wartung und Support',
]

/**
 * Über uns: schlichter Titel, dann die Person auf dunkler Fläche, danach
 * „Wir wachsen" und das Bildbanner.
 */
export default function Team() {
  return (
    <>
      <SeitenTitel
        eyebrow="Über uns"
        titel="Die Person hinter Insyte."
        hintergrund="bg-sand"
      />

      {/* Abstand zwischen hellem Titel und dunkler Fläche */}
      <div className="bg-sand pt-16 md:pt-24" />

      {/* Person */}
      <section className="bg-nacht px-6 py-24 md:py-32">
        <div className="mx-auto grid w-full max-w-seite gap-12 lg:grid-cols-12 lg:items-center lg:gap-20">
          <Einblenden className="lg:col-span-5 xl:col-span-4">
            <div className="relative aspect-[4/5] w-full max-w-[560px] overflow-hidden rounded-2xl bg-white">
              <Image
                src="/portrait-mael.jpg"
                alt="Mael Seewald, Gründer von Insyte"
                fill
                priority
                sizes="(min-width: 1024px) 33vw, 90vw"
                className="object-cover object-center"
              />
            </div>
          </Einblenden>

          <Einblenden verzoegerung={0.1} className="lg:col-span-7 xl:col-span-8">
            <p className="label-mono label-mono-gross text-salbei mb-5">Gründer &amp; Entwickler</p>
            <h2 className="font-display font-bold text-h1-text text-white">Mael Seewald</h2>
            <p className="mt-8 max-w-2xl font-display text-h3 text-sand/85 text-balance">
              Mael Seewald kümmert sich um alles, vom ersten Gespräch bis zur
              Wartung nach dem Launch:
            </p>
            <ul className="mt-7 grid max-w-2xl gap-x-8 gap-y-3 sm:grid-cols-2">
              {AUFGABEN.map((a) => (
                <li key={a} className="flex gap-3 text-sand/85">
                  <span className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-salbei" aria-hidden="true" />
                  {a}
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-wrap gap-3">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full border border-sand/25 px-5 py-3 text-sm font-medium text-sand transition-colors duration-200 hover:border-sand/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand/50"
                >
                  <span className="text-salbei">{l.icon}</span>
                  {l.text}
                </a>
              ))}
            </div>

          </Einblenden>
        </div>
      </section>

      {/* Hintergrund und Arbeitsweise: wer hinter der Firma steht und wie
          er arbeitet. Für Besucher und für Google ein Vertrauenssignal.
          Nur Angaben von Mael, keine Ausbildung (sein Wunsch). */}
      <TextAbschnitt eyebrow="Hintergrund" titel="Warum es Insyte gibt" trennlinie={false}>
        <Fliesstext einstieg>
          <p>
            Mael hat Freude daran, Neues zu erschaffen: aus einer Idee eine
            Website oder ein Werkzeug zu machen, das am Ende wirklich jemand
            benutzt.
          </p>
          <p>
            Insyte ist sein Weg, etwas Eigenes aufzubauen, Schritt für Schritt
            und mit persönlichem Kontakt zu jedem Kunden. Darum gibt es keine
            Projektleiter dazwischen: Wer anruft, spricht mit der Person, die
            auch baut.
          </p>
        </Fliesstext>
      </TextAbschnitt>

      <TextAbschnitt eyebrow="Arbeitsweise" titel="So arbeiten wir">
        <Fliesstext>
          <ul>
            <li>
              <strong>Faire Preise, auch bei kleinem Budget.</strong> Ein Verein
              oder ein kleiner Betrieb bekommt dieselbe Sorgfalt wie ein
              grösserer Auftrag. Websites beginnen bei CHF 1&apos;500, nach dem
              Erstgespräch gibt es eine Offerte mit Festpreis.
            </li>
            <li>
              <strong>Ein Ansprechpartner.</strong> Vom ersten Gespräch bis zur
              Wartung nach dem Livegang dieselbe Person.
            </li>
            <li>
              <strong>Persönlich im Kanton Zürich.</strong> Treffen vor Ort sind
              möglich, wer lieber per Video arbeitet, macht alles per Video.
            </li>
            <li>
              <strong>Schnelle Antwort.</strong> Auf jede Anfrage innerhalb von
              24 Stunden, das Erstgespräch kostet nichts.
            </li>
          </ul>
          <p>
            Wie das aussieht, zeigt zum Beispiel die Website des Quartiervereins{' '}
            <Link href="/projekte/us-avellino-zurigo">US Avellino Zurigo</Link>.
          </p>
        </Fliesstext>
      </TextAbschnitt>

      <TextAbschnitt eyebrow="Mitmachen" titel="Wir wachsen">
        <Fliesstext einstieg>
          <p>
            Insyte ist heute ein Ein-Personen-Betrieb und offen
            für die richtigen Köpfe.
          </p>
        </Fliesstext>
        <Link href="/kontakt" className="group btn-secondary gap-2 mt-10">
          Mitmachen?
          <ArrowIcon bewegt />
        </Link>
      </TextAbschnitt>

      <Abschluss
        titel="Schreib uns direkt."
        text="Wir melden uns innerhalb von 24 Stunden."
        hintergrund="bg-sand"
      />
    </>
  )
}
