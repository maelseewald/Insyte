'use client'

import Link from 'next/link'
import dynamic from 'next/dynamic'

// Kein SSR: WebGL/Three.js existiert nur im Browser.
const HeroStack3D = dynamic(() => import('@/components/ui/HeroStack3D'), {
  ssr: false,
})

// Einblendung als CSS-Keyframe (`.hero-in` in globals.css) statt Framer
// Motion: Framer setzt `opacity: 0` schon im Server-HTML und hebt es erst
// nach der Hydration auf. Mit dem Three.js-Bundle dauert die spürbar, der
// Text wäre so lange unsichtbar. CSS läuft ab dem ersten Paint.
const reveal = (delay: number) =>
  ({ '--hero-in-delay': `${delay}s` }) as React.CSSProperties

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="hero-stat-value">{value}</p>
      <p className="hero-stat-label">{label}</p>
    </div>
  )
}

export default function Hero() {
  return (
    /* `svh` statt `vh`: auf dem Handy rechnet `100vh` die ein- und
       ausfahrende Browserleiste nicht mit. */
    <section
      id="hero"
      data-nav-dunkel
      className="relative min-h-svh bg-nacht overflow-hidden flex items-center px-6 pt-28 pb-16"
    >
      {/* Dekorativer Hintergrund nach Vorlage: Leuchtkanten, gestrichelter
          Kreis mit Wegpunkten, Fluchtlinien, Beschriftung am Rand. */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="hero-bg-glow" />
        <div className="hero-bg-orb hero-bg-orb-1" />
        <div className="hero-bg-orb hero-bg-orb-2" />
        <svg className="hero-bg-rings" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
          <circle className="ring" cx="985" cy="465" r="290" />
          <line className="solid" x1="830" y1="900" x2="1090" y2="0" />
          <line className="dashed" x1="300" y1="900" x2="1440" y2="150" />
          <line className="dashed" x1="1150" y1="640" x2="1440" y2="900" />
          <circle className="dot" cx="1040" cy="178" r="3" />
          <circle className="dot" cx="717" cy="470" r="2.5" />
          <circle className="dot" cx="1275" cy="490" r="2.5" />
          <circle className="dot" cx="758" cy="630" r="3" />
          <circle className="dot" cx="903" cy="750" r="3" />
          <circle className="dot" cx="1195" cy="700" r="2.5" />
          <circle className="dot" cx="1237" cy="285" r="2.5" />
        </svg>

        <div className="hidden xl:block absolute right-10 top-1/2 -translate-y-1/2">
          <p className="hero-side-label">
            IDEEN
            <br />
            DESIGN
            <br />
            TECHNOLOGIE
            <br />
            ERGEBNISSE
          </p>
          <span className="hero-side-dash" />
        </div>

        <div className="hidden xl:block absolute right-10 bottom-14">
          <p className="hero-side-label">
            INSYTE
            <br />
            IDEAS
            <br />
            TO
            <br />
            IMPACT
          </p>
        </div>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] items-center gap-16 lg:grid-cols-[42fr_58fr] lg:gap-12 lg:px-6">
        {/* Textspalte */}
        <div className="text-center lg:text-left">
          <p className="hero-in hero-eyebrow mb-6" style={reveal(0.03)}>
            Digital. Durchdacht. Wirksam.
          </p>

          <h1
            className="hero-in font-display font-bold text-h1-hero text-white text-balance mb-6"
            style={reveal(0.09)}
          >
            Erwecke deine Idee <span className="text-gruen">zum Leben</span>
          </h1>

          <p
            className="hero-in mx-auto max-w-xl text-sand/70 text-lg leading-relaxed mb-9 lg:mx-0"
            style={reveal(0.15)}
          >
            Insyte ist eine Webagentur aus Zürich. Wir entwickeln moderne
            Websites und individuelle Softwarelösungen für KMU, Vereine und
            Unternehmen.
          </p>

          <div
            className="hero-in flex flex-wrap justify-center gap-3 lg:justify-start mb-12"
            style={reveal(0.21)}
          >
            <Link href="/kontakt" className="hero-btn-primary">
              Unverbindliches Gespräch →
            </Link>
            <Link href="/projekte" className="hero-btn-secondary">
              Unsere Arbeiten
            </Link>
          </div>

          <div
            className="hero-in flex flex-wrap justify-center gap-8 lg:justify-start"
            style={reveal(0.27)}
          >
            <Stat value="100%" label="Individuell entwickelt" />
            <Stat value="24h" label="Antwortzeit" />
            <Stat value="Zürich" label="Unser Standort" />
          </div>
        </div>

        {/* 3D-Leistungsstapel */}
        <div className="hero-in" style={reveal(0.3)}>
          <HeroStack3D />
        </div>
      </div>
    </section>
  )
}
