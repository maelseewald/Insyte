import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'SEO-Check',
    titel: 'Website kostenlos prüfen: Bericht per E-Mail',
    // Dasselbe Foto wie die SEO-Leistung: gleiches Thema, gleiches Bild.
    foto: '/startseite/leistung-seo.jpg',
  })
}
