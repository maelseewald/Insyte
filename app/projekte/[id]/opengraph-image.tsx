import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'
import { projectById } from '@/lib/projects'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image({ params }: { params: { id: string } }) {
  const p = projectById(params.id)
  return vorschaubild({
    stichwort: p ? `Projekt · ${p.type}` : 'Projekt',
    titel: p?.name ?? 'Projekt von Insyte',
    foto: p?.bild,
  })
}
