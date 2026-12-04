/**
 * Eine Quelle für die Domain. Vorher stand sie an sieben Stellen im Code –
 * und zeigte auf eine Variante, die der Server weiterleitete. Die Canonicals
 * verwiesen damit auf eine URL, die es so nicht ausliefert.
 *
 * Gewollt ist die Domain ohne www.
 *
 * WICHTIG: Diese Zeile muss zur Primärdomain in Vercel passen. Steht dort www
 * als primär, leitet der Server auf www um – und der Fehler von vorher wäre
 * zurück. Beides gehört zusammen umgestellt.
 */
export const SITE_URL = 'https://insyte.ch'

/** Absolute URL für Canonicals und `og:url`. Pfad mit führendem Slash. */
export function url(path = ''): string {
  return path ? `${SITE_URL}${path}` : SITE_URL
}

/**
 * Feste Kennungen für die strukturierten Daten (JSON-LD). Firma und Person
 * verweisen über diese `@id`s aufeinander, damit Google beide als
 * zusammengehörige Entitäten führt und nicht als zwei zufällige Namen.
 */
export const ORGANISATION_ID = `${SITE_URL}/#organization`
export const PERSON_ID = `${SITE_URL}/team#mael-seewald`

/**
 * Stammdaten für JSON-LD und den Footer. Deckungsgleich mit dem Impressum –
 * Google gleicht diese Angaben mit anderen Quellen ab (Business-Profil,
 * Verzeichnisse), Abweichungen schwächen das lokale Signal.
 */
export const BUSINESS = {
  name: 'Insyte',
  legalName: 'Mael Seewald',
  email: 'info@insyte.ch',
  /* Zwei Formen derselben Nummer: `phone` für `tel:`-Links und JSON-LD, wo
     die internationale Schreibweise erwartet wird, `phoneDisplay` für den
     sichtbaren Text. Eine Nummer, die als Text anders aussieht als im Link,
     wäre für den Abgleich mit dem Business-Profil schädlich. */
  phone: '+41782093113',
  phoneDisplay: '078 209 31 13',
  street: 'Segantinistrasse 200',
  postalCode: '8049',
  city: 'Zürich',
  region: 'ZH',
  country: 'CH',
  /* Exakte Koordinaten des Standorts, aus Google Maps abgelesen. Ungefähre
     Werte wären schlechter als keine: Sie streuen das lokale Signal, statt
     es zu bündeln. Sechs Nachkommastellen sind rund zehn Zentimeter genau,
     mehr trägt keine zusätzliche Information. */
  latitude: 47.408861,
  longitude: 8.489773,
  /* Wie im Google-Business-Profil (von Mael bestätigt am 04.12.2026):
     täglich 07:00 bis 17:00. Änderungen immer an beiden Orten. */
  oeffnungszeiten: { tage: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], von: '07:00', bis: '17:00' },
  /* Google-Business-Profil. Der Maps-Link mit Place-ID ist stabil; der
     g.page-Link öffnet direkt das Bewertungsformular. */
  googleProfil:
    'https://www.google.com/maps/search/?api=1&query=Insyte&query_place_id=ChIJjRUL164LkEcRzmrN__Tr9R0',
  googleBewerten: 'https://g.page/r/Cc5qzf_06_UdEBM/review',
  /* Stand der Google-Bewertungen, von Hand nachführen, wenn neue dazukommen.
     Nur als Text mit Link auf das Profil, bewusst ohne aggregateRating im
     Schema: Google wertet selbst ausgezeichnete Bewertungen des eigenen
     Unternehmens nicht und kann sie als Spam behandeln. */
  bewertungen: { anzahl: 5, schnitt: '5.0', stand: '2026-12-04' },
  sameAs: [
    'https://www.linkedin.com/company/insyte-ch/',
    'https://www.instagram.com/insyte_ch/',
    'https://github.com/maelseewald',
  ],
} as const
