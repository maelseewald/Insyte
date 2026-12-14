import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'
import { leistungBySlug, leistungSlugs } from '@/lib/leistungen'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

// Beim Build erzeugen statt beim Aufruf: Auf Vercel fehlen der Funktion
// zur Laufzeit Foto und Schrift, die Bilder liefen dort auf Fehler 500.
export function generateStaticParams() {
  return leistungSlugs().map((slug) => ({ slug }))
}

export default function Image({ params }: { params: { slug: string } }) {
  const l = leistungBySlug(params.slug)
  return vorschaubild({
    stichwort: l ? `Leistung · ${l.name}` : 'Leistung',
    titel: l?.h1 ?? 'Leistungen von Insyte',
    // Dasselbe Foto wie im Kopf der Leistungsseite.
    foto: l?.bild,
  })
}
