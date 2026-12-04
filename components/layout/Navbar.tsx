'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import ArrowIcon from '@/components/ui/ArrowIcon'
import { heroReveal } from '@/lib/motion'

const NAV_ITEMS = [
  { label: 'Leistungen', href: '/leistungen' },
  { label: 'Projekte', href: '/projekte' },
  { label: 'Blog', href: '/blog' },
  { label: 'Über uns', href: '/team' },
]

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

  // Offenes Mobilmenü: Escape schliesst, die Seite dahinter scrollt nicht mit.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    setMenuOpen(false)
    // Neue Seite, neue Sektionen: dunkel/hell frisch bestimmen.
    window.dispatchEvent(new Event('scroll'))
  }, [pathname])

  // Offenes Mobilmenü: Leiste und Menü bilden eine helle Fläche. Die dunkle
  // Hero-Fassung darüber sähe aus wie ein abgeschnittener Streifen Foto.
  const overDarkHero = overHero && !menuOpen

  // Beim Scrollen zieht sich die Leiste zu einer zentrierten Pille zusammen:
  // schmaler, flacher, rund, mit Fläche. Bei offenem Mobilmenü bleibt sie
  // breit, damit das Menü darunter nicht an einer Pille hängt.
  const compact = scrolled && !menuOpen

  const flaeche = overDarkHero
    ? 'bg-nacht/80 border-sand/10 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.7)]'
    : 'bg-sand/90 border-leinen shadow-[0_18px_40px_-24px_rgba(26,38,22,0.45)]'
  // Bei offenem Menü trägt die Kopfzeile selbst die Fläche (siehe unten),
  // die Leiste darin bleibt durchsichtig.
  const mitFlaeche = scrolled && !menuOpen

  return (
    <header
      // Offenes Mobilmenü: Vollbild. Leiste und Menü sind eine einzige helle
      // Fläche über den ganzen Bildschirm.
      className={`fixed top-0 inset-x-0 z-50 ${
        menuOpen ? 'flex h-svh flex-col bg-sand md:h-auto md:bg-transparent' : 'px-3'
      }`}
    >
      <div
        className={`mx-auto flex w-full flex-col border transition-[max-width,margin-top,padding,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          compact
            ? 'max-w-[960px] mt-3 px-5 rounded-full'
            : menuOpen
              ? 'max-w-full mt-0 px-[23px] rounded-none' /* + 1px Rahmen = px-6 wie das Menü */
              : 'max-w-full mt-0 px-[11px] rounded-none'
        } ${mitFlaeche ? `backdrop-blur-md ${flaeche}` : 'bg-transparent border-transparent'}`}
      >
      <div
        className={`flex items-center justify-between transition-[height] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          compact ? 'h-14' : 'h-20 md:h-[84px]'
        }`}
      >
        {/* Logo */}
        {/* py-3: Trefferfläche über 44 px hoch, die Wortmarke allein ist 22 px. */}
        <Link href="/" className="group flex items-center gap-2 shrink-0 py-3 -my-3">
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
          className="hidden md:flex items-center gap-1"
          aria-label="Hauptnavigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`group relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen ${
                  overDarkHero
                    ? active
                      ? 'text-white'
                      : 'text-white/75 hover:text-white'
                    : active
                      ? 'text-wald'
                      : 'text-erde hover:text-wald'
                }`}
              >
                {/* Fläche hinter dem Wort statt Unterstrich: blendet beim
                    Hover weich ein und wächst dabei leicht auf. Die aktive
                    Seite trägt sie dauerhaft. */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-0 rounded-full transition-[opacity,transform,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    overDarkHero ? 'bg-white/10' : 'bg-wald/[0.07]'
                  } ${
                    active
                      ? 'opacity-100 scale-100'
                      : 'opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100'
                  }`}
                />
                <span className="relative">{item.label}</span>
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
          <ArrowIcon bewegt />
        </Link>

        {/* Mobile hamburger — p-2.5 statt p-1: mit dem 24px-Symbol ergibt
            das eine Trefferfläche von 44px, die Untergrenze für einen
            Daumen. Der negative Rand hält die Optik am alten Platz. */}
        <button
          className={`md:hidden p-2.5 -mr-2.5 rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen ${
            overDarkHero ? 'text-white' : 'text-wald'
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

      {/* Mobilmenü im Vollbild: grosse Menüpunkte, Kontakt unten in
          Daumenreichweite. Die Punkte blenden gestaffelt ein. */}
      {menuOpen && (
        <nav
          className="md:hidden flex flex-1 flex-col overflow-y-auto px-6 pt-4 pb-10"
          aria-label="Mobile Navigation"
        >
          <ul className="border-t border-leinen">
            {NAV_ITEMS.map((item, i) => {
              const active = pathname === item.href
              return (
                <li key={item.href} className="hero-in border-b border-leinen" style={heroReveal(0.04 + i * 0.05)}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group flex items-center justify-between py-5 font-display font-bold text-h2 transition-colors ${
                      active ? 'text-gruen' : 'text-wald hover:text-gruen'
                    }`}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                    <ArrowIcon bewegt />
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="hero-in mt-auto pt-10" style={heroReveal(0.28)}>
            <p className="mb-4 text-sm text-erde">Antwort innerhalb von 24 Stunden, das Erstgespräch kostet nichts.</p>
            <Link
              href="/kontakt"
              className="group btn-primary w-full"
              onClick={() => setMenuOpen(false)}
            >
              Projekt starten
              <ArrowIcon bewegt />
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}
