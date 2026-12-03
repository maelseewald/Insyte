/**
 * Skizzen neben «Worum es geht» auf den Leistungsseiten, links unter dem
 * Titel. Skizzen aus HTML statt Fotos: Rahmen und Linien in Wald, Leinen
 * und Salbei.
 *
 * Bewusst ohne Grün: Grün heisst auf diesen Seiten «hier tippen», und nichts
 * hier ist antippbar. Alles ist `aria-hidden`, die Skizzen sagen nichts, was
 * nicht im Text daneben steht.
 */

/* ---------- Bausteine ---------- */

/** Graue Platzhalterzeile. `w` ist die Breite in Prozent. */
function Zeile({ w, dunkel = false }: { w: number; dunkel?: boolean }) {
  return (
    <span
      className={`block h-2 rounded-sm ${dunkel ? 'bg-wald/25' : 'bg-erde/15'}`}
      style={{ width: `${w}%` }}
    />
  )
}

/** Browserfenster mit drei Punkten in der Titelleiste. */
function Fenster({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`overflow-hidden rounded-xl bg-white shadow-[0_30px_60px_-24px_rgba(26,38,22,0.35)] ring-1 ring-leinen ${className}`}
    >
      <div className="flex items-center gap-1.5 border-b border-leinen px-4 py-2.5">
        <span className="h-2 w-2 rounded-full bg-leinen" />
        <span className="h-2 w-2 rounded-full bg-leinen" />
        <span className="h-2 w-2 rounded-full bg-leinen" />
      </div>
      {children}
    </div>
  )
}

function HakenPunkt() {
  return (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-salbei">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#1A2616" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    </span>
  )
}

/* ---------- Je Leistung eine Skizze für «Worum es geht» ---------- */

/** Webdesign: Laptop-Fenster mit Seitengerüst, davor ein Handy. */
function Webdesign() {
  return (
    <div className="relative pb-10 pr-10">
      <Fenster>
        <div className="flex flex-col gap-3 p-5">
          <div className="flex items-center gap-3">
            <span className="h-2.5 w-10 rounded-sm bg-wald/30" />
            <span className="flex-1" />
            <span className="h-2 w-6 rounded-sm bg-erde/15" />
            <span className="h-2 w-6 rounded-sm bg-erde/15" />
            <span className="h-2 w-6 rounded-sm bg-erde/15" />
          </div>
          <div className="mt-4 flex flex-col gap-2">
            <span className="block h-4 w-[80%] rounded-sm bg-wald/80" />
            <span className="block h-4 w-[55%] rounded-sm bg-wald/80" />
          </div>
          <Zeile w={70} />
          <div className="mt-1 flex gap-2">
            <span className="h-5 w-16 rounded-full bg-wald" />
            <span className="h-5 w-16 rounded-full ring-1 ring-wald/25" />
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <span className="aspect-[4/3] rounded-md bg-salbei" />
            <span className="aspect-[4/3] rounded-md bg-sand" />
            <span className="aspect-[4/3] rounded-md bg-sand" />
          </div>
        </div>
      </Fenster>
      {/* Handy davor: dieselbe Seite, schmal */}
      <div className="absolute bottom-0 right-0 w-[34%] rotate-[4deg] rounded-[1.4rem] bg-wald p-1.5 shadow-[0_24px_40px_-16px_rgba(26,38,22,0.5)]">
        <div className="flex aspect-[9/17] flex-col gap-2 rounded-[1.1rem] bg-white p-3 pt-5">
          <span className="block h-3 w-[85%] rounded-sm bg-wald/80" />
          <span className="block h-3 w-[60%] rounded-sm bg-wald/80" />
          <Zeile w={90} />
          <Zeile w={70} />
          <span className="mt-1 h-4 w-14 rounded-full bg-wald" />
          <span className="mt-auto aspect-[4/3] rounded-md bg-salbei" />
        </div>
      </div>
    </div>
  )
}

/** Webentwicklung: Anwendung mit Seitenleiste und Tabelle, davor eine Anmeldung. */
function Webentwicklung() {
  const zeilen = [78, 62, 70, 55, 66]
  return (
    <div className="relative pb-12 pl-10">
      <Fenster>
        <div className="flex">
          <div className="flex w-[26%] flex-col gap-3 border-r border-leinen bg-sand/60 p-4">
            <span className="h-2.5 w-10 rounded-sm bg-wald/30" />
            <span className="mt-3 h-2 w-full rounded-sm bg-wald/25" />
            <span className="h-2 w-[80%] rounded-sm bg-erde/15" />
            <span className="h-2 w-[70%] rounded-sm bg-erde/15" />
            <span className="h-2 w-[85%] rounded-sm bg-erde/15" />
          </div>
          <div className="flex flex-1 flex-col gap-3 p-4">
            <div className="flex items-center justify-between">
              <span className="h-3 w-24 rounded-sm bg-wald/70" />
              <span className="h-6 w-6 rounded-full bg-salbei" />
            </div>
            <div className="mt-2 flex flex-col divide-y divide-leinen rounded-md ring-1 ring-leinen">
              {zeilen.map((w, i) => (
                <div key={i} className="flex items-center gap-3 px-3 py-2.5">
                  <span className="h-2 rounded-sm bg-erde/20" style={{ width: `${w * 0.6}%` }} />
                  <span className="flex-1" />
                  <span className={`h-3.5 w-12 rounded-full ${i % 2 ? 'bg-sand ring-1 ring-leinen' : 'bg-salbei'}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Fenster>
      <div className="absolute bottom-0 left-0 w-[42%] -rotate-[3deg] rounded-xl bg-white p-4 shadow-[0_24px_40px_-16px_rgba(26,38,22,0.45)] ring-1 ring-leinen">
        <span className="block h-3 w-16 rounded-sm bg-wald/70" />
        <span className="mt-4 block h-7 rounded-md ring-1 ring-leinen" />
        <span className="mt-2 block h-7 rounded-md ring-1 ring-leinen" />
        <span className="mt-3 block h-7 rounded-md bg-wald" />
      </div>
    </div>
  )
}

/** Individuelle Software: Tabelle voller Zellen wird zu einem aufgeräumten Werkzeug. */
function Software() {
  return (
    <div className="relative pb-6 pr-12">
      {/* Hinten: die Excel-Liste */}
      <div className="rotate-[-2deg] overflow-hidden rounded-lg bg-white ring-1 ring-leinen">
        <div className="grid grid-cols-6">
          {Array.from({ length: 48 }).map((_, i) => (
            <span
              key={i}
              className={`h-6 border-b border-r border-leinen ${
                i < 6 ? 'bg-sand' : ''
              } ${[9, 16, 23, 27, 34, 40].includes(i) ? 'bg-salbei/70' : ''}`}
            >
              {i >= 6 && i % 3 !== 0 && (
                <span className="m-2 block h-1.5 rounded-sm bg-erde/15" />
              )}
            </span>
          ))}
        </div>
      </div>
      {/* Vorne: dasselbe als Werkzeug */}
      <div className="absolute -bottom-6 right-0 w-[62%] rotate-[3deg] rounded-xl bg-white p-5 shadow-[0_30px_50px_-20px_rgba(26,38,22,0.45)] ring-1 ring-leinen">
        <span className="block h-3 w-24 rounded-sm bg-wald/70" />
        <div className="mt-4 flex flex-col gap-2.5">
          {[70, 55, 80].map((w, i) => (
            <div key={i} className="flex items-center gap-3">
              <HakenPunkt />
              <span className="h-2 rounded-sm bg-erde/20" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
        <span className="mt-5 block h-7 w-24 rounded-md bg-wald" />
      </div>
    </div>
  )
}

/** SEO: Suchergebnisse, ein Eintrag hebt sich heraus. */
function Seo() {
  return (
    <div className="relative">
      <Fenster>
        <div className="flex flex-col gap-5 p-5">
          <div className="flex items-center gap-3 rounded-full px-4 py-2.5 ring-1 ring-leinen">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4A4438" strokeOpacity="0.6" strokeWidth="2.4" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.35-4.35" />
            </svg>
            <span className="h-2 w-28 rounded-sm bg-erde/25" />
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className={`flex flex-col gap-1.5 ${i === 1 ? 'opacity-0' : ''}`}>
              <span className="h-1.5 w-20 rounded-sm bg-erde/15" />
              <span className="h-2.5 w-[60%] rounded-sm bg-wald/30" />
              <Zeile w={85} />
            </div>
          ))}
        </div>
      </Fenster>
      {/* Der eigene Eintrag, herausgehoben an Stelle zwei */}
      <div className="absolute left-[-8%] right-[6%] top-[42%] flex items-center gap-4 rounded-xl bg-white p-4 shadow-[0_24px_40px_-16px_rgba(26,38,22,0.45)] ring-1 ring-wald/20">
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="h-1.5 w-20 rounded-sm bg-erde/20" />
          <span className="h-3 w-[70%] rounded-sm bg-wald/80" />
          <Zeile w={90} />
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-salbei">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1A2616" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </span>
      </div>
    </div>
  )
}

/** Wartung: Statusübersicht, alles im grünen Bereich (in Salbei, nicht Grün). */
function Wartung() {
  const punkte = ['Sicherung', 'Aktualisierungen', 'Erreichbarkeit', 'SSL-Zertifikat']
  return (
    <div className="relative pb-10 pr-8">
      <Fenster>
        <div className="flex flex-col gap-4 p-5">
          <span className="h-3 w-24 rounded-sm bg-wald/70" />
          {/* Verlauf der Erreichbarkeit als Balken, ohne Zahlen */}
          <div className="flex h-12 items-end gap-1">
            {Array.from({ length: 30 }).map((_, i) => (
              <span key={i} className="flex-1 rounded-sm bg-salbei" style={{ height: `${70 + ((i * 37) % 30)}%` }} />
            ))}
          </div>
          <div className="flex flex-col divide-y divide-leinen">
            {punkte.map((p) => (
              <div key={p} className="flex items-center gap-3 py-2.5">
                <HakenPunkt />
                <span className="text-xs text-erde">{p}</span>
              </div>
            ))}
          </div>
        </div>
      </Fenster>
      <div className="absolute bottom-0 right-0 flex w-[52%] rotate-[3deg] items-start gap-3 rounded-xl bg-white p-4 shadow-[0_24px_40px_-16px_rgba(26,38,22,0.45)] ring-1 ring-leinen">
        <span className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-salbei" />
        <div className="flex flex-1 flex-col gap-1.5">
          <span className="h-2.5 w-[60%] rounded-sm bg-wald/70" />
          <Zeile w={90} />
          <Zeile w={70} />
        </div>
      </div>
    </div>
  )
}

const PROBLEM: Record<string, () => JSX.Element> = {
  'webdesign-zuerich': Webdesign,
  webentwicklung: Webentwicklung,
  'individuelle-software': Software,
  'seo-zuerich': Seo,
  'wartung-support': Wartung,
}

/** Skizze neben «Worum es geht». Unbekannte Leistung: keine Skizze. */
export function ProblemGrafik({ slug }: { slug: string }) {
  const Skizze = PROBLEM[slug]
  return Skizze ? (
    <div aria-hidden="true" className="select-none">
      <Skizze />
    </div>
  ) : null
}
