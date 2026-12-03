import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'Häufige Fragen',
    titel: 'Was uns am häufigsten gefragt wird',
    foto: '/startseite/workshop-tafel.jpg',
  })
}
