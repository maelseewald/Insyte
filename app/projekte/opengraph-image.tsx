import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'Projekte',
    titel: 'Was wir bisher gebaut haben.',
    foto: '/projekte/us-avellino-huddle.jpg',
  })
}
