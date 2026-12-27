import { I_PUNKT, LOGO_AKZENT, LOGO_VIEWBOX, SCHRIFT, SIGNET_MITTE, SIGNET_PUNKT } from '@/lib/logo'

/**
 * Logo «insyte.» als Vektor. «farbig» für helle Flächen (Petrol und
 * Schwarz), «weiss» für dunkle. Mit `bewegt` dreht sich das Signet, wenn
 * ein Eltern-Element mit `group` überfahren wird.
 *
 * Die Höhe kommt über `className` (etwa `h-7 w-auto`). Der Name steht im
 * Link daneben oder im `title`, das SVG selbst ist für Screenreader stumm,
 * ausser `beschriftet` ist gesetzt.
 */
export default function Logo({
  variante = 'farbig',
  bewegt = false,
  beschriftet = false,
  className = '',
}: {
  variante?: 'farbig' | 'weiss'
  bewegt?: boolean
  beschriftet?: boolean
  className?: string
}) {
  const akzent = variante === 'weiss' ? 'fill-white' : 'fill-petrol'
  const schrift = variante === 'weiss' ? 'fill-white' : 'fill-schwarz'
  return (
    // overflow-visible: Der Punkt ragt über den Ring hinaus. Beim Drehen käme er
    // sonst über den Rand der Grafik und würde abgeschnitten.
    <svg
      viewBox={LOGO_VIEWBOX}
      className={`overflow-visible ${className}`}
      role={beschriftet ? 'img' : undefined}
      aria-label={beschriftet ? 'insyte.' : undefined}
      aria-hidden={beschriftet ? undefined : true}
    >
      <g
        className={
          bewegt
            ? 'transition-transform duration-500 ease-out group-hover:rotate-180 motion-reduce:transition-none'
            : undefined
        }
        style={{ transformBox: 'view-box', transformOrigin: `${SIGNET_MITTE.x}px ${SIGNET_MITTE.y}px` }}
      >
        {LOGO_AKZENT.map((d) => (
          <path key={d} className={akzent} fillRule="evenodd" d={d} />
        ))}
        <path className={schrift} fillRule="evenodd" d={SIGNET_PUNKT} />
      </g>
      <path className={akzent} fillRule="evenodd" d={I_PUNKT} />
      {SCHRIFT.map((d) => (
        <path key={d} className={schrift} fillRule="evenodd" d={d} />
      ))}
    </svg>
  )
}
