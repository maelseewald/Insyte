import { heroReveal } from '@/lib/motion'

/**
 * Schlichter heller Seitenkopf ohne Foto: Eyebrow und Titel links,
 * Einleitung rechts. Für Seiten, auf denen der Inhalt direkt sichtbar
 * sein soll statt nach einem bildschirmhohen Fotokopf.
 */
export default function SeitenTitel({
  eyebrow,
  titel,
  lead,
  hintergrund = 'bg-white',
}: {
  eyebrow: React.ReactNode
  titel: React.ReactNode
  lead?: React.ReactNode
  hintergrund?: string
}) {
  return (
    <section className={`${hintergrund} px-6 pt-32 md:pt-40`}>
      <div className="mx-auto grid w-full max-w-seite gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
        {/* Ohne Einleitung bekommt der Titel die ganze Breite, damit er auf
            Laptop und grossem Bildschirm auf einer Zeile Platz hat. */}
        <div className={lead ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <div className="hero-in label-mono label-mono-gross text-gruen mb-4" style={heroReveal(0.02)}>
            {eyebrow}
          </div>
          <h1
            className="hero-in font-display font-bold text-h1-seite text-wald text-balance"
            style={heroReveal(0.06)}
          >
            {titel}
          </h1>
        </div>
        {lead && (
          <div className="hero-in lg:col-span-4 lg:pb-2" style={heroReveal(0.12)}>
            <p className="max-w-xl text-erde text-lg leading-relaxed min-[1800px]:max-w-2xl min-[1800px]:text-xl">{lead}</p>
          </div>
        )}
      </div>
    </section>
  )
}
