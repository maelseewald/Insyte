import { vorschaubild, vorschauAlt, vorschauGroesse, vorschauTyp } from '@/lib/vorschaubild'
import { artikelBySlug } from '@/lib/blog'

export const alt = vorschauAlt
export const size = vorschauGroesse
export const contentType = vorschauTyp

export default function Image({ params }: { params: { slug: string } }) {
  const a = artikelBySlug(params.slug)
  return vorschaubild({
    stichwort: a ? `Blog · ${a.thema}` : 'Blog',
    titel: a?.titel ?? 'Blog von Insyte',
    foto: a?.bild,
  })
}
