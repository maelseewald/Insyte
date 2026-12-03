import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'Blog',
    titel: 'Was wir bei der Arbeit lernen.',
    foto: '/startseite/blog-speisekarte.jpg',
  })
}
