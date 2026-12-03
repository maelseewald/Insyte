import { projectsByNewest } from '@/lib/projects'
import ProjektListe from '@/components/sections/ProjektListe'
import SeitenTitel from '@/components/bausteine/SeitenTitel'
import Abschluss from '@/components/bausteine/Abschluss'

export default function ProjekteSeite() {
  const anzahl = projectsByNewest.length

  return (
    <>
      <SeitenTitel
        eyebrow={`Projekte · ${String(anzahl).padStart(2, '0')}`}
        titel="Was wir bisher gebaut haben."
        hintergrund="bg-sand"
      />

      <section className="bg-sand px-6 pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="mx-auto max-w-seite">
          <ProjektListe projects={projectsByNewest} ton="hell" erstesBildPrioritaet />
        </div>
      </section>

      <Abschluss
        titel="Dein Projekt als Nächstes?"
        text="Wir sind offen für Aufträge. Schreib uns, und wir schauen gemeinsam, was möglich ist."
        hintergrund="bg-sand"
      />
    </>
  )
}
