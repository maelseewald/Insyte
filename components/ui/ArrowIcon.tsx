/** Hover-Bewegung: rückt nach rechts, sobald das umgebende `group`-Element
    gehovert wird. Ohne Bewegung bei `prefers-reduced-motion`. */
const BEWEGT = 'transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none'
const ZURUECK =
  'rotate-180 transition-transform duration-200 group-hover:-translate-x-1 motion-reduce:transform-none'

/**
 * Pfeil für Buttons und Links. Ein Zeichen `→` im Text wirkt je nach Schrift
 * dünn und sitzt zu tief, dieser hier passt sich per `currentColor` an die
 * Textfarbe an.
 *
 * - `bewegt`: rückt beim Hover nach rechts. Das Elternelement braucht dafür
 *   die Klasse `group`.
 * - `zurueck`: zeigt nach links und rückt beim Hover nach links.
 */
export default function ArrowIcon({
  className = '',
  bewegt = false,
  zurueck = false,
}: {
  className?: string
  bewegt?: boolean
  zurueck?: boolean
}) {
  const bewegung = zurueck ? ZURUECK : bewegt ? BEWEGT : ''
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`${bewegung} ${className}`.trim()}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}
