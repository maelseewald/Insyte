// Hintergrund-Dekor für dunkle Flächen (`bg-nacht`): nur die Lichtverhältnisse
// aus dem Hero (leuchtende Scheibenkanten, Vignette), ohne Kreise und
// Linien. Der Elternteil braucht `relative overflow-hidden`, sein Inhalt
// `relative`, damit er über dem Dekor liegt.
export default function NachtDeko() {
  return <div className="nacht-deko" aria-hidden="true" />
}
