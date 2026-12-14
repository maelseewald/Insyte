import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'
import { projectById, projectIds } from '@/lib/projects'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

// Beim Build erzeugen statt beim Aufruf: Auf Vercel fehlen der Funktion
// zur Laufzeit Foto und Schrift, die Bilder liefen dort auf Fehler 500.
export function generateStaticParams() {
  return projectIds().map((id) => ({ id }))
}

export default function Image({ params }: { params: { id: string } }) {
  const p = projectById(params.id)
  return vorschaubild({
    stichwort: p ? `Projekt · ${p.type}` : 'Projekt',
    titel: p?.name ?? 'Projekt von Insyte',
    foto: p?.bild,
  })
}
