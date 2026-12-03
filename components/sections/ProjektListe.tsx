'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { type Project } from '@/lib/projects'

/**
 * Projektliste im Wechsel Bild/Text. Dieselbe Liste steht hell auf
 * /projekte und dunkel auf der Startseite, darum stecken die Farben in
 * einem Satz je Ton statt verstreut im Markup.
 */
export type Ton = 'hell' | 'dunkel'

const FARBEN = {
  hell: {
    linie: 'border-leinen',
    titel: 'text-wald',
    text: 'text-erde',
    leise: 'text-erde/80',
    wert: 'text-wald',
    hauptlink: 'text-wald hover:text-gruen',
    nebenlink: 'text-erde/80 hover:text-wald',
    bild: 'bg-white ring-leinen',
    raster: 'bg-[radial-gradient(rgba(26,38,22,0.12)_1px,transparent_1px)]',
    platzhalter: 'text-wald/80',
    schatten:
      'shadow-[0_24px_48px_-24px_rgba(26,38,22,0.3)] group-hover:shadow-[0_36px_64px_-24px_rgba(26,38,22,0.4)]',
  },
  dunkel: {
    linie: 'border-white/10',
    titel: 'text-white',
    text: 'text-sand/70',
    leise: 'text-sand/45',
    wert: 'text-sand/85',
    hauptlink: 'text-white hover:text-gruen',
    nebenlink: 'text-sand/60 hover:text-white',
    bild: 'bg-white/[0.03] ring-white/10',
    raster: 'bg-[radial-gradient(rgba(246,243,238,0.08)_1px,transparent_1px)]',
    platzhalter: 'text-sand/80',
    schatten:
      'shadow-[0_32px_64px_-24px_rgba(0,0,0,0.7)] group-hover:shadow-[0_44px_80px_-24px_rgba(0,0,0,0.85)]',
  },
} as const

function PfeilIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="transition-transform duration-300 group-hover:translate-x-1"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  )
}

function ExternalIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  )
}

function GithubIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.58 2 12.25c0 4.53 2.87 8.37 6.84 9.73.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.36-3.37-1.36-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05a9.36 9.36 0 0 1 2.5-.34c.85 0 1.71.12 2.5.34 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.26 10.26 0 0 0 22 12.25C22 6.58 17.52 2 12 2Z" />
    </svg>
  )
}

/**
 * Projektbild ohne Browserleiste, damit Fotos wie Fotos wirken. Der
 * Schatten hebt das Bild von der Fläche ab. Beim Darüberfahren hebt es sich
 * etwas an und der Schatten wächst. Das ist die Rückmeldung, dass man es
 * anklicken kann. Projekte ohne Screenshot bekommen eine ruhige Fläche mit
 * Punktraster und Namen, damit das Wechselspiel Bild/Text auch dort hält.
 */
function ProjektBild({
  project,
  prioritaet,
  ton,
}: {
  project: Project
  prioritaet: boolean
  ton: Ton
}) {
  const f = FARBEN[ton]
  return (
    <Link
      href={`/projekte/${project.id}`}
      tabIndex={-1}
      aria-hidden="true"
      className={`group block overflow-hidden rounded-2xl ring-1 transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${f.bild} ${f.schatten}`}
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        {project.bild ? (
          <Image
            src={project.bild}
            alt=""
            fill
            sizes="(min-width: 1024px) 720px, 100vw"
            priority={prioritaet}
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div
            className={`absolute inset-0 flex items-center justify-center [background-size:18px_18px] ${f.raster}`}
          >
            <span className={`font-display font-bold text-h3 ${f.platzhalter}`}>
              {project.name}
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}

/**
 * Wächst beim Hereinscrollen von 90 % auf volle Grösse, bis das Bild in der
 * Mitte des Fensters steht. Gerade, ohne Drehung: Nur die Grösse ändert sich.
 * Bei «Bewegung reduzieren» steht es sofort in voller Grösse.
 */
function ScrollZoom({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const wenigerBewegung = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  })
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1])

  return (
    <motion.div ref={ref} style={wenigerBewegung ? undefined : { scale }}>
      {children}
    </motion.div>
  )
}

function ProjektEintrag({
  project,
  index,
  anzahl,
  ton,
  prioritaet,
}: {
  project: Project
  index: number
  anzahl: number
  ton: Ton
  prioritaet: boolean
}) {
  const f = FARBEN[ton]
  const bildRechts = index % 2 === 1
  const nummer = String(index + 1).padStart(2, '0')

  return (
    <motion.article
      id={project.id}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`scroll-mt-28 grid items-center gap-10 border-t py-16 md:py-20 lg:grid-cols-12 lg:gap-12 ${f.linie}`}
    >
      <div
        className={
          bildRechts ? 'lg:order-2 lg:col-span-7 lg:col-start-6' : 'lg:col-span-7'
        }
      >
        <ScrollZoom>
          <ProjektBild project={project} prioritaet={prioritaet} ton={ton} />
        </ScrollZoom>
      </div>

      <div
        className={
          bildRechts ? 'lg:col-span-4 lg:col-start-1' : 'lg:col-span-4 lg:col-start-9'
        }
      >
        <p className={`label-mono tabular-nums ${f.leise}`}>
          {nummer} / {String(anzahl).padStart(2, '0')}
        </p>

        {/* Verlinkt auf die Detailseite: sonst wäre sie nur über die Sitemap
            erreichbar und bekäme keinerlei internes Linkgewicht. */}
        <h3 className={`mt-4 font-display font-bold text-h2 ${f.titel}`}>
          <Link
            href={`/projekte/${project.id}`}
            className="transition-colors hover:text-gruen"
          >
            {project.name}
          </Link>
        </h3>

        <p className={`mt-5 text-base leading-relaxed ${f.text}`}>
          {project.description}
        </p>

        {project.result && (
          <p className={`mt-4 font-display font-bold leading-snug ${f.titel}`}>
            {project.result}
          </p>
        )}

        {/* Eckdaten als ruhige Tabelle statt Tag-Zeilen: gleiche Stellen,
            gleiche Ausrichtung in jedem Eintrag. */}
        <dl className={`mt-8 grid grid-cols-3 gap-4 border-y py-4 text-sm ${f.linie}`}>
          <div>
            <dt className={`label-mono ${f.leise}`}>Jahr</dt>
            <dd className={`mt-1.5 tabular-nums ${f.wert}`}>{project.year}</dd>
          </div>
          <div>
            <dt className={`label-mono ${f.leise}`}>Art</dt>
            <dd className={`mt-1.5 ${f.wert}`}>{project.type}</dd>
          </div>
          <div>
            <dt className={`label-mono ${f.leise}`}>Bereich</dt>
            <dd className={`mt-1.5 ${f.wert}`}>{project.category}</dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            href={`/projekte/${project.id}`}
            className={`group inline-flex items-center gap-2 py-2 text-sm font-medium transition-colors ${f.hauptlink}`}
          >
            Projekt ansehen
            <PfeilIcon />
          </Link>
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 py-2 text-sm transition-colors ${f.nebenlink}`}
              aria-label={`Website von ${project.name} ansehen`}
            >
              <ExternalIcon />
              Website
            </a>
          )}
          {project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 py-2 text-sm transition-colors ${f.nebenlink}`}
              aria-label={`${project.name} auf GitHub`}
            >
              <GithubIcon />
              GitHub
            </a>
          )}
        </div>
      </div>
    </motion.article>
  )
}

export default function ProjektListe({
  projects,
  ton,
  erstesBildPrioritaet = false,
}: {
  projects: Project[]
  ton: Ton
  /** Nur wenn die Liste weit oben steht und das erste Bild sofort sichtbar ist. */
  erstesBildPrioritaet?: boolean
}) {
  return (
    <div className={`border-b ${FARBEN[ton].linie}`}>
      {projects.map((project, i) => (
        <ProjektEintrag
          key={project.id}
          project={project}
          index={i}
          anzahl={projects.length}
          ton={ton}
          prioritaet={erstesBildPrioritaet && i === 0}
        />
      ))}
    </div>
  )
}
