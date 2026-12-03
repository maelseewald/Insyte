import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'
import { standortBySlug } from '@/lib/standorte'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  const standort = standortBySlug('webagentur-schweiz')!
  return vorschaubild({
    stichwort: standort.eyebrow,
    titel: standort.h1,
    foto: '/startseite/zuerich.jpg',
  })
}
