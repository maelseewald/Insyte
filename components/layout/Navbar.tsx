'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_ITEMS = [
  { label: 'Leistungen', href: '/leistungen' },
  { label: 'Projekte', href: '/projekte' },
  { label: 'Über uns', href: '/team' },
]

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [overHero, setOverHero] = useState(true)
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()

  // `overHero`: die Kopfzeile liegt noch über einer dunklen Sektion, die
  // die Seite oben beginnt (`data-nav-dunkel`, z. B. Hero oder
  // Kontakt). Solange gilt die dunkle Fassung, danach die helle.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
      const dunkel = document.querySelector<HTMLElement>('[data-nav-dunkel]')
      setOverHero(
        !!dunkel &&
          dunkel.offsetTop <= 120 &&
          window.scrollY < dunkel.offsetTop + dunkel.offsetHeight - 72
      )
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    // Neue Seite, neue Sektionen: dunkel/hell frisch bestimmen.
    window.dispatchEvent(new Event('scroll'))
  }, [pathname])

  const overDarkHero = overHero

  // Beim Scrollen zieht sich die Leiste zu einer zentrierten Pille zusammen:
  // schmaler, flacher, rund, mit Fläche. Bei offenem Mobilmenü bleibt sie
  // breit, damit das Menü darunter nicht an einer Pille hängt.
  const compact = scrolled && !menuOpen

  const flaeche = overDarkHero
    ? 'bg-nacht/80 border-sand/10 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.7)]'
    : 'bg-sand/90 border-leinen shadow-[0_18px_40px_-24px_rgba(26,38,22,0.45)]'
  const mitFlaeche = compact || scrolled

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 px-3"
    >
      <div
        className={`mx-auto flex flex-col border transition-[max-width,margin-top,padding,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          compact ? 'max-w-[960px] mt-3 px-5 rounded-full' : 'max-w-[1440px] mt-0 px-3 lg:px-9 rounded-none'
        } ${mitFlaeche ? `backdrop-blur-md ${flaeche}` : 'bg-transparent border-transparent'}`}
      >
      <div
        className={`flex items-center justify-between transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          compact ? 'h-14' : 'h-20 md:h-[84px]'
        }`}
      >
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2 shrink-0">
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-500 ease-out group-hover:rotate-180"
          >
            <circle cx="11" cy="11" r="9.5" stroke="#2E7D4F" strokeWidth="2.2" />
            <circle cx="11" cy="11" r="3.5" fill="#2E7D4F" />
          </svg>
          <span
            className={`font-display font-bold text-h4 leading-none transition-colors duration-300 ${
              overDarkHero ? 'text-white' : 'text-wald'
            }`}
          >
            insyte<span className="text-gruen">.</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden md:flex items-center gap-9"
          aria-label="Hauptnavigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group relative text-sm font-medium transition-colors duration-200 ${
                  overDarkHero
                    ? active
                      ? 'text-white'
                      : 'text-white/75 hover:text-white'
                    : active
                      ? 'text-wald'
                      : 'text-erde hover:text-gruen'
                }`}
              >
                {item.label}
                <span
                  className={`absolute -bottom-1 left-0 h-0.5 bg-gruen transition-all duration-300 ${
                    active ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </Link>
            )
          })}
        </nav>

        {/* Desktop CTA — Pille mit Rahmen statt Fläche: die Kopfzeile bleibt leicht. */}
        <Link
          href="/kontakt"
          className={`group hidden md:inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium shrink-0 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen focus-visible:ring-offset-2 ${
            overDarkHero
              ? 'border-white/30 text-white hover:border-white/60 focus-visible:ring-offset-nacht'
              : 'border-wald/25 text-wald hover:border-wald/50 focus-visible:ring-offset-sand'
          }`}
        >
          Kontakt
          <ArrowIcon className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none" />
        </Link>

        {/* Mobile hamburger — p-2.5 statt p-1: mit dem 24px-Symbol ergibt
            das eine Trefferfläche von 44px, die Untergrenze für einen
            Daumen. Der negative Rand hält die Optik am alten Platz. */}
        <button
          className={`md:hidden p-2.5 -mr-2.5 transition-colors duration-300 ${
            overDarkHero && !menuOpen ? 'text-white' : 'text-wald'
          }`}
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Menü schliessen' : 'Menü öffnen'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <line x1="4" y1="8" x2="20" y2="8" />
              <line x1="4" y1="16" x2="20" y2="16" />
            </svg>
          )}
        </button>
      </div>

      </div>

      {/* Mobile slide-down menu */}
      {menuOpen && (
        <nav
          // Deckend, nicht `bg-sand/95 backdrop-blur-sm`: das Weichzeichnen
          // greift innerhalb der Kopfzeile nicht, die selbst schon eines
          // setzt — der Seiteninhalt las sich dadurch mitten durch die
          // Menüpunkte hindurch.
          className="md:hidden -mx-3 bg-sand border-t border-leinen px-6 py-4 flex flex-col gap-1 shadow-[0_18px_28px_-24px_rgba(26,38,22,0.5)]"
          aria-label="Mobile Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                // Die ganze Zeile ist die Trefferfläche, nicht nur das
                // Wort: `w-fit py-1` ergab 30px hohe Ziele, die auf dem
                // Handy schwer zu treffen sind.
                className={`block py-3 text-base font-medium transition-colors ${
                  active
                    ? 'text-wald underline decoration-gruen decoration-2 underline-offset-4'
                    : 'text-erde hover:text-gruen'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            )
          })}
          <Link
            href="/kontakt"
            className="btn-primary text-center mt-2"
            onClick={() => setMenuOpen(false)}
          >
            Kontakt
          </Link>
        </nav>
      )}
    </header>
  )
}
