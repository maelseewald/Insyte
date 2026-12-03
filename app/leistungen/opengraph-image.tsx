import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'Leistungen',
    titel: 'Websites, Software und Betreuung, alles aus einer Hand.',
    foto: '/startseite/tafel-skizze.jpg',
  })
}
