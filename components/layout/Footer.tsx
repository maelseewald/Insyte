import Link from 'next/link'
import { BUSINESS } from '@/lib/site'
import { leistungen } from '@/lib/leistungen'
import { standorte } from '@/lib/standorte'

const NAVIGATION = [
  { label: 'Startseite', href: '/' },
  { label: 'Leistungen', href: '/leistungen' },
  { label: 'Projekte', href: '/projekte' },
  { label: 'Über uns', href: '/team' },
  { label: 'FAQ', href: '/faq' },
  { label: 'SEO-Check', href: '/seo-check' },
  { label: 'Kontakt', href: '/kontakt' },
]

const SOCIAL = [
  {
    label: 'Insyte auf LinkedIn',
    href: 'https://www.linkedin.com/company/insyte-ch/',
    icon: (
      <>
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6zM2 9h4v12H2z" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: 'Insyte auf Instagram',
    href: 'https://www.instagram.com/insyte_ch/',
    icon: (
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.64.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.7 3.7 0 01-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.81-.25-2.23-.41a3.7 3.7 0 01-1.38-.9 3.7 3.7 0 01-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.81.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.9 5.9 0 00.63 4.14c-.3.76-.5 1.64-.56 2.91C.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.9 5.9 0 002.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 002.13-1.38 5.9 5.9 0 001.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 00-1.38-2.13A5.9 5.9 0 0019.86.63c-.76-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 100 12.32 6.16 6.16 0 000-12.32zM12 16a4 4 0 110-8 4 4 0 010 8zm7.85-10.41a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z" />
    ),
  },
  {
    label: 'Mael Seewald auf GitHub',
    href: 'https://github.com/maelseewald',
    icon: (
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.36-3.37-1.36-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.36 9.36 0 0 1 2.5-.34c.85 0 1.71.12 2.5.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
    ),
  },
]

const linkKlasse =
  'block w-fit py-1.5 text-sm text-sand/75 transition-colors hover:text-white'

function Spalte({
  titel,
  children,
}: {
  titel: string
  children: React.ReactNode
}) {
  return (
    <div>
      <h2 className="label-mono text-sand/45">{titel}</h2>
      <div className="mt-4">{children}</div>
    </div>
  )
}

export default function Footer() {
  return (
    <footer className="bg-nacht pt-14 md:pt-16">
      <div className="px-6 md:px-10 lg:px-16">
        {/* Trennlinie mit Wortmarke in der Mitte */}
        <div className="flex items-center gap-5" aria-hidden="true">
          <span className="h-px flex-1 bg-white/10" />
          <span className="label-mono text-sand/40">Insyte</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        <div className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr] lg:gap-12 md:py-16">
          {/* Marke */}
          <div className="sm:col-span-2 lg:col-span-1 lg:pr-6">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <svg
                width="30"
                height="30"
                viewBox="0 0 22 22"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="9.5" stroke="white" strokeWidth="2.2" />
                <circle cx="11" cy="11" r="3.5" fill="#26776A" />
              </svg>
              <span className="font-display font-bold text-h3 text-white">
                insyte<span className="text-gruen">.</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-sand/65">
              Webagentur aus Zürich für moderne Websites, Webentwicklung und
              individuelle Software. Für KMU, Vereine und Unternehmen in der
              ganzen Schweiz.
            </p>
            <div className="mt-7 flex gap-3">
              {SOCIAL.map((s) => (
                <a
                  key={s.href}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-sand/70 transition-colors hover:border-gruen hover:text-white"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    {s.icon}
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Adresse sichtbar auf jeder Seite, nicht nur im Impressum: Google
              gleicht Name/Adresse mit dem Business-Profil und Verzeichnissen
              ab. Das `address`-Element macht den Bezug auch semantisch klar. */}
          <Spalte titel="Kontakt">
            <address className="not-italic text-sm text-sand/75">
              <span className="block py-1.5">{BUSINESS.name}</span>
              <span className="block py-1.5">{BUSINESS.street}</span>
              <span className="block py-1.5">
                {BUSINESS.postalCode} {BUSINESS.city}, Schweiz
              </span>
              <span className="mt-2 block">
                <a href={`mailto:${BUSINESS.email}`} className={linkKlasse}>
                  {BUSINESS.email}
                </a>
              </span>
              <span className="block">
                <a href={`tel:${BUSINESS.phone}`} className={linkKlasse}>
                  {BUSINESS.phoneDisplay}
                </a>
              </span>
            </address>
          </Spalte>

          <Spalte titel="Navigation">
            <nav aria-label="Footer Navigation">
              <ul>
                {NAVIGATION.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className={linkKlasse}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Spalte>

          <Spalte titel="Leistungen">
            <ul>
              {leistungen.map((l) => (
                <li key={l.slug}>
                  <Link href={`/leistungen/${l.slug}`} className={linkKlasse}>
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </Spalte>

          {/* Landingpages im Footer, weil Links von jeder Seite aus stärker
              wirken als von einer einzelnen. Bewusst abgesetzt statt in die
              Hauptnavigation gedrängt. */}
          <Spalte titel="Schwerpunkte">
            <nav aria-label="Standorte und Schwerpunkte">
              <ul>
                {standorte.map((standort) => (
                  <li key={standort.slug}>
                    <Link href={`/${standort.slug}`} className={linkKlasse}>
                      {standort.eyebrow}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </Spalte>
        </div>
      </div>

      <div className="border-t border-white/10 px-6 md:px-10 lg:px-16">
        <div className="flex flex-col gap-3 py-7 text-xs text-sand/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Insyte, Mael Seewald. Alle Rechte vorbehalten.</p>
          <nav aria-label="Rechtliches" className="flex gap-6">
            <Link href="/impressum" className="py-1 transition-colors hover:text-white">
              Impressum
            </Link>
            <Link href="/datenschutz" className="py-1 transition-colors hover:text-white">
              Datenschutz
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
