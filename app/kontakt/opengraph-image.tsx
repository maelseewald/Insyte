import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'Kontakt',
    titel: 'Projekt starten: Antwort innerhalb von 24 Stunden',
    foto: '/startseite/arbeitsplatz-laptop.jpg',
  })
}
