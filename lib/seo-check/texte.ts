// Texte, die Besucher sehen oder die wörtlich ins CRM gehen: an einer Stelle, damit
// Formular, API und CRM-Eintrag nie auseinanderlaufen.
export const consentText =
  'Mit dem Absenden bist du einverstanden, dass Insyte dir den Bericht schickt und dich dazu kontaktieren darf.'

export const besucherHinweis =
  'Den ganzen Bericht mit Erklärungen und Reihenfolge bekommst du in 1 bis 2 Arbeitstagen per E-Mail. Wir schauen jede Anfrage persönlich an.'

// Kurzes Urteil unter der Punktzahl. Bewusst beschreibend, ohne Versprechen: Die Punktzahl
// misst nur die Technik der Startseite, nicht die Platzierung bei Google.
export function urteil(punktzahl: number): string {
  if (punktzahl >= 90) return 'Sehr solide Grundlage'
  if (punktzahl >= 60) return 'Gute Basis mit Luft nach oben'
  return 'Hier liegt viel Potenzial'
}

// Zeit der Messung für Duplikate, in Schweizer Zeit: Der Server läuft in UTC, der Besucher
// erwartet aber seine Ortszeit. Ungültige Angaben ergeben null, dann bleibt die Zeile weg.
export function messzeitText(iso: string): string | null {
  const datum = new Date(iso)
  if (Number.isNaN(datum.getTime())) return null
  const zeit = new Intl.DateTimeFormat('de-CH', {
    timeZone: 'Europe/Zurich',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(datum)
  return `Gemessen um ${zeit} Uhr`
}
