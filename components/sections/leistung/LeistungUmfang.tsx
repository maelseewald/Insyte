import Link from 'next/link'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Haken from '@/components/ui/Haken'
import Einblenden from '@/components/bausteine/Einblenden'
import { preisText, type Leistung } from '@/lib/leistungen'
import AbschnittTitel from '@/components/bausteine/AbschnittTitel'

/**
 * «Was enthalten ist» auf den Leistungsseiten: links der Preis als dunkle
 * Karte, rechts die Liste im Zeilenstil des Ablaufs.
 */
export default function LeistungUmfang({ leistung }: { leistung: Leistung }) {
  return (
    <section className="bg-white px-6 py-24 md:py-32">
      <div className="mx-auto grid w-full max-w-seite gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Einblenden>
              <AbschnittTitel eyebrow="Umfang">
                Was enthalten ist
              </AbschnittTitel>
            </Einblenden>
            <Einblenden verzoegerung={0.1} className="mt-10 rounded-2xl bg-nacht p-8 md:p-10">
              <p className="label-mono text-salbei/70">Preis</p>
              <p className="mt-3 font-display font-bold text-h2 text-white">{preisText(leistung)}</p>
              <p className="mt-4 text-sand/75 leading-relaxed">{leistung.preisHinweis}</p>
              <Link href="/kontakt" className="group hero-btn-primary mt-8">
                {leistung.preisAb === null ? leistung.ctaAktion : 'Projekt starten'}
                <ArrowIcon bewegt />
              </Link>
            </Einblenden>
          </div>
        </div>

        <ul className="lg:col-span-7 lg:pt-24">
          {leistung.enthalten.map((punkt) => (
            <li key={punkt} className="border-t border-leinen">
              <Einblenden className="flex gap-5 py-6 md:py-7">
                <Haken groesse={20} className="mt-1" />
                <span className="text-lg text-wald leading-relaxed">{punkt}</span>
              </Einblenden>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
