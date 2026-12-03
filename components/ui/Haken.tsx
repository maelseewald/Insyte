/** Grüner Haken vor Listenpunkten («Das ist dabei», «Was enthalten ist»). */
export default function Haken({ groesse = 18, className = '' }: { groesse?: number; className?: string }) {
  return (
    <svg
      width={groesse}
      height={groesse}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 text-gruen ${className}`.trim()}
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
