'use client'

import { useState } from 'react'
import Link from 'next/link'

/**
 * Leistungen als Liste mit isometrischem Plattenstapel daneben. Genau eine
 * Leistung ist aktiv (Zeiger oder Tastaturfokus auf ihrer Zeile): sie
 * bekommt das grüne Panel, ihre Platte rutscht aus dem Stapel nach vorne.
 * Styles in globals.css unter `.ls-*`.
 *
 * Bewusst kein Hover auf den Platten: die aktive rutscht unter dem Zeiger
 * weg, die Nachbarin würde aktiv, und das flackert.
 *
 * Daten sind die fünf echten Leistungsseiten.
 */

type Zeile = {
  slug: string
  titel: string
  kurz: string
  platte: string
  icon: 'monitor' | 'wachstum' | 'code' | 'ebenen' | 'schild'
}

const ZEILEN: Zeile[] = [
  {
    slug: 'webdesign-zuerich',
    titel: 'Webdesign',
    kurz: 'Individuelle Websites, die deine Marke stärken und überzeugen.',
    platte: 'Webdesign',
    icon: 'monitor',
  },
  {
    slug: 'seo-zuerich',
    titel: 'SEO & Wachstum',
    kurz: 'Mehr Sichtbarkeit, mehr Besucher, mehr Kunden.',
    platte: 'SEO',
    icon: 'wachstum',
  },
  {
    slug: 'webentwicklung',
    titel: 'Webentwicklung',
    kurz: 'Web-Apps, Portale und Buchungssysteme, alles im Browser.',
    platte: 'Entwicklung',
    icon: 'code',
  },
  {
    slug: 'individuelle-software',
    titel: 'Individuelle Software',
    kurz: 'Massgeschneiderte Werkzeuge für deine Prozesse.',
    platte: 'Software',
    icon: 'ebenen',
  },
  {
    slug: 'wartung-support',
    titel: 'Wartung & Support',
    kurz: 'Updates, Sicherheit und ein fester Ansprechpartner.',
    platte: 'Wartung',
    icon: 'schild',
  },
]

function Icon({ type }: { type: Zeile['icon'] }) {
  const common = {
    width: 24,
    height: 24,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (type) {
    case 'monitor':
      return (
        <svg {...common}>
          <rect x="3" y="4" width="18" height="12" rx="2" />
          <path d="M8 20h8M12 16v4" />
        </svg>
      )
    case 'wachstum':
      return (
        <svg {...common}>
          <path d="M4 20V10M10 20V6M16 20v-8M22 20V4" />
          <path d="M4 9l6-4 6 5 6-6" />
        </svg>
      )
    case 'code':
      return (
        <svg {...common}>
          <path d="M8 8 4 12l4 4M16 8l4 4-4 4M13 5l-2 14" />
        </svg>
      )
    case 'ebenen':
      return (
        <svg {...common}>
          <path d="m12 3 9 5-9 5-9-5 9-5z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
      )
    case 'schild':
      return (
        <svg {...common}>
          <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      )
  }
}

export default function LeistungenStapel() {
  const [aktiv, setAktiv] = useState(0)

  return (
    <section id="leistungen" className="ls relative overflow-hidden bg-sand px-6 py-24 md:py-32">
      <div className="mx-auto w-full max-w-7xl">
        {/* text-h1 auf einer h2: Abschnittstitel in Hero-Grösse, wie im Statement. */}
        <h2 className="font-display font-bold text-h1 text-wald max-w-3xl">
          Digitale Lösungen
          <br />
          mit <span className="text-gruen">Substanz.</span>
        </h2>
        <p className="mt-6 max-w-2xl text-erde text-lg leading-relaxed">
          Von der ersten Idee bis zum laufenden Produkt: Wir gestalten,
          entwickeln und optimieren digitale Lösungen.
        </p>

        <div className="mt-12 grid items-center gap-16 md:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        {/* Links: Stapel */}
        <div className="ls-buehne" aria-hidden="true">
          <svg className="ls-ring" viewBox="0 0 400 400">
            <circle cx="200" cy="200" r="190" />
          </svg>
          <div className="ls-stapel">
            {ZEILEN.map((z, i) => (
              <div
                key={z.slug}
                className={`ls-platte ${i === aktiv ? 'ls-platte-aktiv' : ''}`}
                style={{ '--i': i } as React.CSSProperties}
              >
                <span className="ls-platte-nr">0{i + 1}</span>
                <span className="ls-platte-icon">
                  <Icon type={z.icon} />
                </span>
                <span className="ls-platte-name">{z.platte}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Rechts: Liste */}
        <div>
          <ul className="ls-liste">
            {ZEILEN.map((z, i) => (
              <li key={z.slug}>
                <Link
                  href={`/leistungen/${z.slug}`}
                  className={`ls-zeile ${i === aktiv ? 'ls-zeile-aktiv' : ''}`}
                  onPointerEnter={() => setAktiv(i)}
                  onFocus={() => setAktiv(i)}
                >
                  <span className="ls-nr">
                    0{i + 1}
                    <span className="ls-nr-linie" aria-hidden="true" />
                  </span>
                  <span className="ls-kachel">
                    <Icon type={z.icon} />
                  </span>
                  <span className="ls-text">
                    <span className="ls-titel">{z.titel}</span>
                    <span className="ls-kurz">{z.kurz}</span>
                  </span>
                  <span className="ls-pfeil" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12h14M13 6l6 6-6 6" />
                    </svg>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        </div>
      </div>
    </section>
  )
}
