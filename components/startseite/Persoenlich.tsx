import Link from 'next/link'
import Image from 'next/image'
import ArrowIcon from '@/components/ui/ArrowIcon'
import Einblenden from '@/components/bausteine/Einblenden'
import GoogleBewertungen from '@/components/ui/GoogleBewertungen'

/**
 * Wer hinter Insyte steht: dunkle Kontrastfläche mitten in der hellen
 * Seite, das Porträt bündig an der linken Kante, der Text daneben.
 */
export default function Persoenlich() {
  return (
    <section id="ueber-mich" className="bg-nacht px-6 py-24 md:py-32">
      <div className="mx-auto grid w-full max-w-seite gap-12 lg:grid-cols-12 lg:items-center lg:gap-20">
        <Einblenden className="lg:col-span-5 xl:col-span-3">
          <figure>
            <div className="relative aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-2xl bg-white">
              <Image
                src="/portrait-mael.jpg"
                alt="Mael Seewald, Gründer von Insyte"
                fill
                sizes="(min-width: 1024px) 30vw, 90vw"
                className="object-cover object-center"
              />
            </div>
            <figcaption className="mt-5 flex max-w-[520px] items-baseline justify-between gap-4">
              <span className="font-display font-bold text-h4 text-white">Mael Seewald</span>
              <span className="label-mono text-sand/60">Gründer, Zürich</span>
            </figcaption>
          </figure>
        </Einblenden>

        <Einblenden verzoegerung={0.1} className="lg:col-span-7 xl:col-span-8">
          <p className="label-mono label-mono-gross text-gruen mb-5">Hinter Insyte</p>
          <h2 className="font-display font-bold text-h1 text-white text-balance">
            Kein anonymer Anbieter
          </h2>
          <p className="mt-8 max-w-2xl font-display text-h3 text-sand/80 text-balance">
            Bei Insyte arbeitest du direkt mit der Person, die dein Projekt
            baut. Wir hören zu, denken mit und erklären Technik in einfacher
            Sprache.
          </p>
          <Link
            href="/team"
            className="group mt-10 inline-flex items-center gap-2 rounded-full border border-sand/25 px-6 py-3.5 text-sm font-medium text-sand transition-colors duration-200 hover:border-sand/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand/50"
          >
            Über uns
            <ArrowIcon bewegt />
          </Link>
          <div className="mt-6">
            <GoogleBewertungen dunkel />
          </div>
        </Einblenden>
      </div>
    </section>
  )
}
