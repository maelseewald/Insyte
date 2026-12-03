import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * Vorlage für die Vorschaubilder geteilter Links (WhatsApp, LinkedIn,
 * Slack, X …). Links auf dunklem Grund Wortmarke, Stichwort und Titel der
 * Seite, rechts das Foto der Seite. Jede Route mit eigenem Bild legt ein
 * `opengraph-image.tsx` an, das diese Funktion aufruft.
 *
 * Gerendert wird über Satori: nur Flexbox, keine beliebigen CSS-Features.
 * Jedes `div` mit mehr als einem Kind braucht ein explizites `display: flex`.
 */
export const vorschauGroesse = { width: 1200, height: 630 }
export const vorschauTyp = 'image/png'
export const vorschauAlt = 'Insyte: Websites und Software aus Zürich'

// Brand-Tokens aus tailwind.config.ts, Satori kennt die Tailwind-Klassen nicht.
const WALD = '#1A2616'
const GRUEN = '#2E7D4F'
const SALBEI = '#D6EDE0'
const SAND = '#F6F3EE'

/**
 * Satori kennt `next/font` nicht und hat ohne geladene Datei nur eine
 * Standardschrift in einem Schnitt. Darum Inter Tight Bold (die
 * Display-Schrift der Seite) direkt aus app/fonts lesen. Satori braucht
 * TTF, woff2 versteht es nicht. Fehlt die Datei, rendert das Bild mit der
 * Standardschrift weiter, statt den ganzen Build zu kippen.
 */
let schriftCache: Promise<ArrayBuffer | null> | null = null
function ladeDisplaySchrift(): Promise<ArrayBuffer | null> {
  schriftCache ??= readFile(join(process.cwd(), 'app', 'fonts', 'InterTight-Bold.ttf'))
    .then((daten) => daten.buffer.slice(daten.byteOffset, daten.byteOffset + daten.byteLength) as ArrayBuffer)
    .catch(() => null)
  return schriftCache
}

/** Foto aus `public/` als Data-URL, damit Satori es ohne Server laden kann. */
async function ladeFoto(pfad: string): Promise<string | null> {
  try {
    const daten = await readFile(join(process.cwd(), 'public', pfad))
    const typ = pfad.endsWith('.png') ? 'image/png' : 'image/jpeg'
    return `data:${typ};base64,${daten.toString('base64')}`
  } catch {
    return null
  }
}

/** Lange Titel kleiner setzen, damit sie in drei bis vier Zeilen passen. */
function titelGroesse(titel: string): number {
  if (titel.length <= 28) return 68
  if (titel.length <= 50) return 56
  if (titel.length <= 80) return 46
  return 40
}

export async function vorschaubild({
  stichwort,
  titel,
  foto,
}: {
  /** Kleine Zeile über dem Titel, etwa «Blog · SEO». */
  stichwort: string
  titel: string
  /** Pfad unter `public/`, etwa «/startseite/code.jpg». */
  foto?: string
}) {
  const [schrift, bild] = await Promise.all([
    ladeDisplaySchrift(),
    foto ? ladeFoto(foto) : Promise.resolve(null),
  ])

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: WALD,
          fontFamily: 'Inter Tight, sans-serif',
        }}
      >
        {/* Text */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: bild ? 680 : 1200,
            padding: '60px 64px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 38,
                height: 38,
                borderRadius: 999,
                border: `4px solid ${SAND}`,
              }}
            >
              <div style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: GRUEN }} />
            </div>
            <div style={{ display: 'flex', fontSize: 34, color: SAND, fontWeight: 700 }}>
              insyte
              <span style={{ color: GRUEN }}>.</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                display: 'flex',
                fontSize: 22,
                color: SALBEI,
                letterSpacing: 3,
                textTransform: 'uppercase',
                marginBottom: 20,
              }}
            >
              {stichwort}
            </div>
            <div
              style={{
                display: 'flex',
                fontSize: titelGroesse(titel),
                lineHeight: 1.08,
                letterSpacing: -1.5,
                color: '#FFFFFF',
                fontWeight: 700,
              }}
            >
              {titel}
            </div>
          </div>
        </div>

        {/* Foto, randlos bis an die rechte Kante */}
        {bild && (
          <div style={{ display: 'flex', width: 520, height: 630 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={bild}
              alt=""
              width={520}
              height={630}
              style={{ width: 520, height: 630, objectFit: 'cover' }}
            />
          </div>
        )}
      </div>
    ),
    {
      ...vorschauGroesse,
      fonts: schrift
        ? [{ name: 'Inter Tight', data: schrift, weight: 700 as const, style: 'normal' as const }]
        : [],
    },
  )
}
