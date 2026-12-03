import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'

/**
 * Abschluss jeder Seite: Foto, dunkel überlagert, grosse Aufforderung.
 * Titel, Text und Foto lassen sich pro Seite anpassen.
 */
export default function Abschluss({
  titel = 'Hast du ein Projekt im Kopf?',
  text = 'Schreib uns, wir schauen es uns an und melden uns innerhalb von 24 Stunden.',
  button = 'Projekt starten',
  href = '/kontakt',
  bild = '/startseite/arbeitsplatz-laptop.jpg',
  hintergrund = 'bg-white',
}: {
  titel?: string
  text?: string
  button?: string
  href?: string
  bild?: string
  /** Fläche um das Banner, passend zur Sektion davor. */
  hintergrund?: string
}) {
  return (
    <section className={`${hintergrund} px-6 pb-6`}>
      <div className="relative mx-auto w-full max-w-seite overflow-hidden rounded-3xl bg-nacht">
        <Image src={bild} alt="" fill sizes="100vw" className="object-cover object-right" />
        <div className="absolute inset-0 bg-gradient-to-r from-nacht/95 via-nacht/70 to-nacht/10" aria-hidden="true" />
        <Einblenden className="relative px-8 py-24 md:px-16 md:py-36">
          <h2 className="max-w-3xl font-display font-bold text-h1 text-white text-balance">
            {titel}
          </h2>
          <p className="mt-6 max-w-lg text-sand/75 text-lg leading-relaxed">{text}</p>
          <Link href={href} className="group btn-primary gap-2 mt-10">
            {button}
            <ArrowIcon bewegt />
          </Link>
        </Einblenden>
      </div>
    </section>
  )
}
