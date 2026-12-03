/** Ein Abschnitt der Projektgeschichte – `titel` wird zur h2 der Detailseite. */
export type StoryAbschnitt = { titel: string; text: string[] }

export type Project = {
  id: string
  name: string
  type: string
  category: 'Website' | 'Software'
  year: string
  /** YYYY-MM, used for chronological sorting */
  date: string
  tags: string[]
  description: string
  /** Optionales Ergebnis / Outcome */
  result?: string
  /**
   * Lange Fassung, nur für die Detailseite. Bewusst getrennt von
   * `description`: die kurze Fassung steht in den Karten des Zeitstrahls und
   * in der Meta-Description und darf dort nicht 500 Wörter lang werden.
   */
  story?: StoryAbschnitt[]
  /**
   * Bild unter `public/projekte/`: ein Stimmungsbild, das das Projekt
   * repräsentiert, kein Screenshot (Regeln und Prompt in CLAUDE.md). Ohne
   * Bild zeigt die Liste eine gestaltete Fläche mit dem Projektnamen.
   */
  bild?: string
  /** Live-Website des Projekts (optional) */
  liveUrl?: string
  /** Öffentliches GitHub-Repo (optional) */
  repoUrl?: string
}

const ALL: Project[] = [
  {
    id: 'us-avellino-zurigo',
    name: 'US Avellino Zurigo',
    type: 'Vereinswebsite',
    category: 'Website',
    year: '2026',
    date: '2026-11',
    tags: ['Website', 'Zweisprachig', 'Verein'],
    description:
      'Die Website des Fussballvereins US Avellino Zurigo aus Zürich-Altstetten: sieben Mannschaften, News, Sponsoren und Kontakt, auf Deutsch und Italienisch.',
    bild: '/projekte/us-avellino-huddle.jpg',
    liveUrl: 'https://www.usavellinozurigo.com',
    story: [
      {
        titel: 'Der Verein',
        text: [
          'US Avellino Zurigo spielt seit 2003 in Zürich-Altstetten. Ein Quartierverein mit sieben Mannschaften, von der 5. Liga bis zu den E-Junioren, in dem jede und jeder mitmachen darf.',
        ],
      },
      {
        titel: 'Was die Website kann',
        text: [
          'Alles, was Mitglieder, Eltern und Interessierte suchen, steht an einem Ort: die Mannschaften mit ihren Seiten, aktuelle News, Sponsoren und Gönner, Fotos, Events und das Trainingslager.',
          'Wer neu dazukommen will, fragt direkt auf der Startseite ein Schnuppertraining an. Die ganze Seite gibt es auf Deutsch und auf Italienisch.',
        ],
      },
    ],
  },
]

export const projectsByNewest: Project[] = [...ALL].sort((a, b) =>
  b.date.localeCompare(a.date)
)

/** The newest N projects (for the homepage teaser). */
export const latestProjects = (n: number): Project[] =>
  projectsByNewest.slice(0, n)

/** Ein Projekt über seine ID – für die Detailseiten unter /projekte/[id]. */
export const projectById = (id: string): Project | undefined =>
  ALL.find((project) => project.id === id)

/** Alle IDs – Grundlage für generateStaticParams und die Sitemap. */
export const projectIds = (): string[] => ALL.map((project) => project.id)
