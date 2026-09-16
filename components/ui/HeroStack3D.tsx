'use client'

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import * as THREE from 'three'

/**
 * Drei Leistungskarten in einer echten Three.js-Szene (react-three-fiber):
 * Kamera, Szenengraph, Tiefe und Zeigerneigung kommen aus Three.js, die
 * Kartenflächen selbst sind HTML, das drei über `Html transform` mit der
 * Kameramatrix in den Raum projiziert. Bewusst KEINE zusätzlichen
 * WebGL-Flächen darunter: die CSS-3D- und die WebGL-Projektion liefen um
 * einige Pixel auseinander, der Text ragte über die Fläche hinaus.
 *
 * Sie liegen wie ein Fächer auf einer nach hinten gekippten Ebene, jede
 * auf einer eigenen Tiefenebene: die oberste am weitesten weg (kleiner),
 * die unterste am nächsten (grösser), jede obere überlappt die nächste.
 *
 * Masse: 1 CSS-Pixel = distanceFactor/400 Welt-Einheiten (drei-Konvention),
 * mit distanceFactor 4 also 100 px pro Einheit.
 *
 * Kein SSR: WebGL existiert nur im Browser (Hero.tsx lädt per next/dynamic).
 */

const PX_PER_UNIT = 100
const DISTANCE_FACTOR = 400 / PX_PER_UNIT
export const CARD_PX = { w: 360, h: 208 }

type Tone = 'light' | 'mid' | 'dark'

type CardData = {
  key: string
  title: string
  tagline: string
  href: string
  tone: Tone
  icon: 'monitor' | 'bars' | 'code'
}

const CARDS: CardData[] = [
  {
    key: 'webdesign',
    title: 'Webdesign',
    tagline: 'Moderne Websites,\ndie Eindruck hinterlassen.',
    href: '/leistungen/webdesign-zuerich',
    tone: 'light',
    icon: 'monitor',
  },
  {
    key: 'seo',
    title: 'SEO',
    tagline: 'Mehr Sichtbarkeit.\nMehr Kunden.',
    href: '/leistungen/seo-zuerich',
    tone: 'mid',
    icon: 'bars',
  },
  {
    key: 'software',
    title: 'Software',
    tagline: 'Individuelle Lösungen\nfür deine Prozesse.',
    href: '/leistungen/individuelle-software',
    tone: 'dark',
    icon: 'code',
  },
]

// Flächenfarben; Tiefe kommt aus Perspektive und dem CSS-Schatten.
const TONE_COLOR: Record<Tone, string> = {
  light: '#F7F6F2',
  mid: '#E2E6E0',
  dark: '#0F1512',
}

function Icon({ type, dark }: { type: CardData['icon']; dark: boolean }) {
  const stroke = dark ? '#D6EDE0' : '#2E7D4F'
  const common = {
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke,
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  if (type === 'monitor') {
    return (
      <svg {...common}>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8M12 16v4" />
      </svg>
    )
  }
  if (type === 'bars') {
    return (
      <svg {...common}>
        <path d="M6 20V10M12 20V4M18 20v-7" />
      </svg>
    )
  }
  return (
    <svg {...common}>
      <path d="M8 8 4 12l4 4M16 8l4 4-4 4" />
    </svg>
  )
}

/* Stilisierte Berglandschaft als Strichzeichnung statt Stockfoto — belegt
   dieselbe Bildecke wie in der Vorlage, ohne ein Foto zu erfinden. */
function Landscape() {
  return (
    <svg className="stack-card-image" viewBox="0 0 160 96" preserveAspectRatio="none" aria-hidden="true">
      <rect width="160" height="96" fill="#1A2616" />
      <path d="M0 96V62l26-28 22 22 18-30 24 34 20-18 22 26 28-22v50z" fill="#2F3D33" />
      <path d="M0 96V74l30-20 24 16 22-26 20 22 26-14 38 30v14z" fill="#3E5044" />
      <path d="M0 96V84l40-14 30 10 26-16 32 12 32-8v28z" fill="#55685B" />
    </svg>
  )
}

function CardContent({
  data,
  onEnter,
  onLeave,
}: {
  data: CardData
  onEnter?: () => void
  onLeave?: () => void
}) {
  const dark = data.tone === 'dark'
  return (
    <div
      className={`stack-card ${dark ? 'stack-card-dark' : 'stack-card-light'}`}
      style={{
        width: CARD_PX.w,
        height: CARD_PX.h,
        backgroundColor: TONE_COLOR[data.tone],
        pointerEvents: 'auto',
      }}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <span className="stack-card-icon">
        <Icon type={data.icon} dark={dark} />
      </span>
      <p className="stack-card-title">{data.title}</p>
      <p className="stack-card-tagline">{data.tagline}</p>
      <span className="stack-card-accent" aria-hidden="true" />
      {data.key === 'webdesign' && <Landscape />}
      {/* tabIndex=-1: die Szene ist gesamthaft aria-hidden (Ziele stehen
          bereits im Leistungen-Dropdown), ein fokussierbarer Link darin
          wäre sonst ein per Tab erreichbares, aber unsichtbares Element. */}
      <Link href={data.href} className="stack-card-arrow" tabIndex={-1} aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>
    </div>
  )
}

/* Versatz: Karte i liegt STEP tiefer (lokal -y), SHIFT weiter links und
   — entscheidend — LIFT näher am Betrachter (lokal +z). Die Karten liegen
   damit auf drei klar getrennten Ebenen übereinander statt in einer
   gemeinsamen, in der sich ihre Kanten schneiden würden. */
const STEP = 1.6
const SHIFT = 0.36
const LIFT = 0.4

/* Zielposition beim Scrollen: eng gestapelt, nur ein Hauch Versatz, damit
   die Kanten der unteren Karten sichtbar bleiben. */
const STACK_STEP = 0.1
const STACK_SHIFT = 0.07
const STACK_LIFT = 0.16

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

/* Zustand statt Scrubbing: sobald gescrollt wurde, ist das Ziel „gestapelt“
   (1), ganz oben „gefächert“ (0). Den Weg dazwischen animiert die Dämpfung
   in useFrame, nicht die Scrollposition. */
function stackTarget(): number {
  return window.scrollY > 40 ? 1 : 0
}

function Card({
  data,
  index,
  hovered,
  setHovered,
  reduced,
  progress,
}: {
  data: CardData
  index: number
  hovered: string | null
  setHovered: (key: string | null) => void
  reduced: boolean
  progress: React.MutableRefObject<number>
}) {
  const group = useRef<THREE.Group>(null)

  const baseX = index * -SHIFT
  const baseY = STEP - index * STEP
  const baseZ = (2 - index) * LIFT

  const stackX = index * -STACK_SHIFT
  const stackY = STACK_STEP - index * STACK_STEP
  const stackZ = (2 - index) * STACK_LIFT

  // Position zwischen Fächer (p = 0) und Stapel (p = 1), gedämpft. Hover
  // nur als leichte Vergrösserung, kein Anheben.
  useFrame(() => {
    if (!group.current) return
    const p = easeInOut(progress.current)
    // Langsamere Dämpfung als beim Hover: der Stapelwechsel soll ~0.8 s
    // dauern, nicht zuschnappen.
    const damp = reduced ? 1 : 0.07
    const g = group.current
    g.position.x += (lerp(baseX, stackX, p) - g.position.x) * damp
    g.position.y += (lerp(baseY, stackY, p) - g.position.y) * damp
    g.position.z += (lerp(baseZ, stackZ, p) - g.position.z) * damp
    const targetScale = hovered === data.key ? 1.025 : 1
    g.scale.setScalar(g.scale.x + (targetScale - g.scale.x) * damp)
  })

  // Feste Stapelreihenfolge für die HTML-Flächen: drei sortiert sonst nach
  // Abstand des Kartenmittelpunkts zur Kamera — und die obere Karte ist
  // als Ganzes weiter weg, obwohl sie an der Überlappung vorne liegt.
  const z = 30 - index * 10

  return (
    <group ref={group} position={[baseX, baseY, baseZ]}>
      <Html
        transform
        distanceFactor={DISTANCE_FACTOR}
        zIndexRange={[z, z]}
        style={{ pointerEvents: 'none', transformStyle: 'preserve-3d' }}
      >
        <CardContent
          data={data}
          onEnter={() => setHovered(data.key)}
          onLeave={() => setHovered(null)}
        />
      </Html>
    </group>
  )
}

function Scene({ reduced }: { reduced: boolean }) {
  const [hovered, setHovered] = useState<string | null>(null)
  const rig = useRef<THREE.Group>(null)
  const progress = useRef(0)

  useEffect(() => {
    const update = () => {
      progress.current = stackTarget()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  // Grundneigung: Ebene oben nach hinten gekippt (x), linke Seite dem
  // Betrachter zugewandt (y), leicht im Uhrzeigersinn gedreht (z). Der
  // Zeiger (r3f-normalisiert, -1..1) verschiebt das nur um wenige Grad.
  const BASE_X = -0.36
  const BASE_Y = 0.2
  const BASE_Z = -0.12

  // Der ganze Stapel schwebt als Einheit (eine Phase) — schwebten die
  // Karten einzeln, zitterte die Überlappungskante.
  // Beim Stapeln richtet sich die Ebene etwas auf (weniger Kippung).
  useFrame((state) => {
    if (!rig.current) return
    const p = easeInOut(progress.current)
    const targetY = lerp(BASE_Y, 0.12, p) + (reduced ? 0 : state.pointer.x * 0.06)
    const targetX = lerp(BASE_X, -0.2, p) + (reduced ? 0 : state.pointer.y * -0.04)
    const targetZ = lerp(BASE_Z, -0.06, p)
    const damp = reduced ? 1 : 0.08
    rig.current.rotation.y += (targetY - rig.current.rotation.y) * damp
    rig.current.rotation.x += (targetX - rig.current.rotation.x) * damp
    rig.current.rotation.z += (targetZ - rig.current.rotation.z) * damp
    rig.current.position.y = 0.1 + (reduced ? 0 : Math.sin(state.clock.elapsedTime * 0.5) * 0.04)
  })

  return (
    <group ref={rig} position={[0.5, 0.1, 0]} rotation={[BASE_X, BASE_Y, BASE_Z]}>
      {CARDS.map((data, index) => (
        <Card
          key={data.key}
          data={data}
          index={index}
          hovered={hovered}
          setHovered={setHovered}
          reduced={reduced}
          progress={progress}
        />
      ))}
    </group>
  )
}

/* Ohne WebGL (abgeschaltet, alte Geräte, manche Firmenbrowser) wirft der
   Canvas beim Mount und würde die ganze Seite in die Next-Fehlergrenze
   reissen. Deshalb: Fähigkeit vorher prüfen, Laufzeitfehler auffangen,
   und in beiden Fällen denselben Stapel als flache CSS-Fassung zeigen. */
function hatWebGL(): boolean {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class CanvasFehlergrenze extends Component<
  { fallback: ReactNode; children: ReactNode },
  { fehler: boolean }
> {
  state = { fehler: false }
  static getDerivedStateFromError() {
    return { fehler: true }
  }
  render() {
    return this.state.fehler ? this.props.fallback : this.props.children
  }
}

function StackFallback() {
  return (
    <div className="stack3d-canvas stack-fallback" aria-hidden="true">
      {CARDS.map((data, index) => (
        <div
          key={data.key}
          className="stack-fallback-card"
          style={{ '--i': index } as React.CSSProperties}
        >
          <CardContent data={data} />
        </div>
      ))}
    </div>
  )
}

export default function HeroStack3D() {
  const reduced = useReducedMotion() ?? false
  const [webgl, setWebgl] = useState<boolean | null>(null)

  useEffect(() => {
    setWebgl(hatWebGL())
  }, [])

  if (webgl === null) return <div className="stack3d-canvas" aria-hidden="true" />
  if (!webgl) return <StackFallback />

  return (
    <CanvasFehlergrenze fallback={<StackFallback />}>
      <div className="stack3d-canvas" aria-hidden="true">
        <Canvas
          camera={{ position: [0, 0, 12.5], fov: 30 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true }}
        >
          <Suspense fallback={null}>
            <Scene reduced={reduced} />
          </Suspense>
        </Canvas>
      </div>
    </CanvasFehlergrenze>
  )
}
