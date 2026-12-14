import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'
import { artikelBySlug, artikelSlugs } from '@/lib/blog'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

// Beim Build erzeugen statt beim Aufruf: Auf Vercel fehlen der Funktion
// zur Laufzeit Foto und Schrift, die Bilder liefen dort auf Fehler 500.
export function generateStaticParams() {
  return artikelSlugs().map((slug) => ({ slug }))
}

export default function Image({ params }: { params: { slug: string } }) {
  const a = artikelBySlug(params.slug)
  return vorschaubild({
    stichwort: a ? `Blog · ${a.thema}` : 'Blog',
    titel: a?.titel ?? 'Blog von Insyte',
    foto: a?.bild,
  })
}
