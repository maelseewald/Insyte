import { BUSINESS } from '@/lib/site'

/**
 * Hinweis auf die Google-Bewertungen mit Link zum Business-Profil.
 * Nur Text und Link, bewusst ohne aggregateRating im Schema (siehe
 * `bewertungen` in lib/site.ts). Zahlen dort nachführen.
 */
export default function GoogleBewertungen({ dunkel = false }: { dunkel?: boolean }) {
  const { anzahl, schnitt } = BUSINESS.bewertungen
  const sterne = Math.round(parseFloat(schnitt))
  return (
    <a
      href={BUSINESS.googleProfil}
      target="_blank"
      rel="noopener"
      className={`group inline-flex items-center gap-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gruen ${
        dunkel ? 'text-sand/85 hover:text-white' : 'text-wald hover:text-gruen'
      }`}
    >
      <span aria-hidden="true" className={`tracking-[0.1em] ${dunkel ? 'text-salbei' : 'text-gruen'}`}>
        {'★'.repeat(sterne)}
        <span className="opacity-30">{'★'.repeat(5 - sterne)}</span>
      </span>
      <span>
        {schnitt} aus {anzahl} Google-Bewertungen
      </span>
      <span className="sr-only">(öffnet Google Maps)</span>
    </a>
  )
}
