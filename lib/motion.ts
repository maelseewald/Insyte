import type { CSSProperties } from 'react'
import { type Variants } from 'framer-motion'

/** Einblenden von unten, für framer-motion (components/sections/Kontakt.tsx). */
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: 'easeOut' },
  },
}

/**
 * Verzögerung für `.hero-in` (app/globals.css). Die Einblendung läuft als
 * CSS-Keyframe ab dem ersten Paint, ohne auf die Hydration zu warten.
 * Gebrauch: `<h1 className="hero-in" style={heroReveal(0.06)}>`.
 */
export const heroReveal = (delay: number) =>
  ({ '--hero-in-delay': `${delay}s` }) as CSSProperties
