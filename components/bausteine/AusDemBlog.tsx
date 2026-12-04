import Einblenden from '@/components/bausteine/Einblenden'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'
import ArtikelKarte from '@/components/bausteine/ArtikelKarte'
import type { Artikel } from '@/lib/blog'

/**
 * Passende Blogartikel am Ende einer Seite. Verlinkt die Artikel von den
 * Seiten aus, zu denen sie gehören: ohne solche Links bekommt ein Artikel
 * nur Gewicht von der Blogübersicht. Ohne Artikel kein Abschnitt.
 */
export default function AusDemBlog({
  artikel,
  titel = 'Weiterlesen im Blog',
  hintergrund = 'bg-sand',
}: {
  artikel: Artikel[]
  titel?: string
  hintergrund?: string
}) {
  if (artikel.length === 0) return null
  return (
    <section className={`${hintergrund} px-6 py-24 md:py-32`}>
      <div className="mx-auto w-full max-w-seite">
        <Einblenden className="mb-12 md:mb-16">
          <AbschnittTitel eyebrow="Aus dem Blog">{titel}</AbschnittTitel>
        </Einblenden>
        <ul className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {artikel.map((a) => (
            <li key={a.slug}>
              <ArtikelKarte artikel={a} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
