/**
 * Titel eines Abschnitts: kleines grünes Stichwort (Eyebrow) über einer
 * grossen Überschrift. Auf allen Seiten gleich, damit Abschnitte
 * einheitlich beginnen.
 */
export default function AbschnittTitel({
  eyebrow,
  children,
}: {
  eyebrow: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <>
      <p className="label-mono label-mono-gross text-gruen mb-4">{eyebrow}</p>
      <h2 className="font-display font-bold text-h1 text-wald text-balance">{children}</h2>
    </>
  )
}
