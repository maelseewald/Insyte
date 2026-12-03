/**
 * Vorschaubild der Startseite und Rückfalllösung für Seiten ohne eigenes.
 * Gestaltung in lib/vorschaubild.tsx.
 */
import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image() {
  return vorschaubild({
    stichwort: 'Webagentur aus Zürich',
    titel: 'Erwecke deine Idee zum Leben',
    foto: '/startseite/arbeitsplatz-laptop.jpg',
  })
}
