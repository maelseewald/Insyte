/**
 * Helle Pille oben links auf einem Foto: Preis, Thema oder Ort.
 * Das Elternelement muss `relative` sein.
 */
export default function BildBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-wald backdrop-blur">
      {children}
    </span>
  )
}
