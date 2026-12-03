import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'
import { leistungBySlug, type Schritt } from '@/lib/leistungen'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'

// Startseite: Ablauf am Beispiel einer Website, aus denselben Daten wie die
// Leistungsseite. Der optionale Wartungsschritt bleibt dort weg.
const WEBSITE_SCHRITTE = (leistungBySlug('webdesign-zuerich')?.vorgehen ?? []).filter(
  (s) => !s.optional
)

/**
 * Ablauf als nummerierte Liste, links Titel und Foto stehend. Auf der
 * Startseite und auf jeder Leistungsseite derselbe Aufbau.
 */
export default function Ablauf({
  eyebrow = 'Ablauf',
  titel = 'So entsteht deine Website',
  schritte = WEBSITE_SCHRITTE,
  bild = '/startseite/workshop-tafel.jpg',
  hintergrund = 'bg-white',
}: {
  eyebrow?: React.ReactNode
  titel?: React.ReactNode
  schritte?: Schritt[]
  bild?: string
  hintergrund?: string
}) {
  return (
    <section id="ablauf" className={`${hintergrund} scroll-mt-16 px-6 py-24 md:py-32`}>
      <div className="mx-auto grid w-full max-w-seite gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Einblenden>
              <AbschnittTitel eyebrow={eyebrow}>
                {titel}
              </AbschnittTitel>
            </Einblenden>
            <Einblenden verzoegerung={0.1} className="relative mt-10 aspect-[4/3] overflow-hidden rounded-2xl">
              <Image
                src={bild}
                alt=""
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover"
              />
            </Einblenden>
          </div>
        </div>

        <ol className="lg:col-span-7 lg:pt-24">
          {schritte.map((s, i) => (
            <li key={s.titel} className={`border-t ${s.optional ? 'border-dashed border-erde/30' : 'border-leinen'}`}>
              <Einblenden className="grid grid-cols-[auto_1fr] gap-6 py-8 md:gap-10 md:py-10">
                <span
                  className={`font-display font-bold text-h2 tabular-nums ${
                    s.optional ? 'text-erde/40' : 'text-gruen'
                  }`}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="flex flex-wrap items-center gap-3 font-display font-bold text-h3 text-wald">
                    {s.titel}
                    {s.optional && (
                      <span className="label-mono rounded-full border border-leinen px-2.5 py-1 text-erde/70">
                        Optional
                      </span>
                    )}
                  </h3>
                  <p className="mt-3 max-w-xl text-erde leading-relaxed">{s.text}</p>
                  {s.link && (
                    <Link
                      href={s.link.href}
                      className="group mt-4 inline-flex items-center gap-2 font-medium text-wald transition-colors hover:text-gruen"
                    >
                      {s.link.text}
                      <ArrowIcon bewegt />
                    </Link>
                  )}
                </div>
              </Einblenden>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
