/**
 * Blogartikel. Ein neuer Artikel ist ein neuer Eintrag in `artikel`:
 * Übersicht, Detailseite und Sitemap lesen alle von hier.
 *
 * Der Inhalt besteht aus Blöcken statt aus Markdown. So braucht es keinen
 * Parser, und jeder Block bekommt genau die Gestaltung aus den
 * Design-Standards.
 */

/** Ein Link mitten im Text. Interne Pfade beginnen mit «/». */
export type Verweis = { text: string; href: string }

/** Reiner Text oder Text mit eingestreuten Links. */
export type Text = string | (string | Verweis)[]

export type Block =
  | { typ: 'absatz'; text: Text }
  | { typ: 'zwischentitel'; text: string }
  | { typ: 'liste'; punkte: string[] }
  | { typ: 'zitat'; text: string }

export type Artikel = {
  /** Teil der URL: /blog/<slug>. Nur Kleinbuchstaben, Ziffern und Bindestriche. */
  slug: string
  titel: string
  /**
   * Titel für Google, wenn `titel` länger als rund 55 Zeichen ist: Google
   * schneidet in den Suchergebnissen nach etwa 60 Zeichen ab, «| Insyte»
   * kommt noch dazu. Ohne Angabe gilt `titel`.
   */
  metaTitel?: string
  /** Ein bis zwei Sätze. Steht in der Übersicht und als Meta-Description. */
  vorspann: string
  /** Veröffentlichung, Format YYYY-MM-DD. */
  datum: string
  /** Thema als kurzes Stichwort, z. B. «SEO» oder «Webdesign». */
  thema: string
  /** Titelbild unter `public/`, für die Karte in der Übersicht. */
  bild: string
  /**
   * Leistungsseiten (Slugs aus lib/leistungen.ts), zu denen der Artikel
   * passt. Dort erscheint er unter «Aus dem Blog» und bekommt so interne
   * Links. Mindestens eine, sonst hängt der Artikel nur an der Übersicht.
   */
  leistungen: string[]
  inhalt: Block[]
  /** Eigener Abschluss-Banner. Ohne Angabe gilt der allgemeine. */
  abschluss?: { titel: string; text: string; button?: string }
}

const artikel: Artikel[] = [
  {
    slug: 'speisekarte-pdf-google',
    titel: 'Speisekarte auf der Website: PDF kostet dich Gäste',
    vorspann:
      'Steht deine Speisekarte nur als PDF oder Foto online, findet Google deine Gerichte kaum und Gäste am Handy geben auf. So machst du es besser.',
    datum: '2026-11-30',
    thema: 'Gastronomie',
    bild: '/startseite/blog-speisekarte.jpg',
    leistungen: ['webdesign-zuerich', 'seo-zuerich'],
    inhalt: [
      {
        typ: 'absatz',
        text: 'Du kennst das vielleicht selbst: Du hast Hunger, suchst am Handy ein Restaurant in der Nähe und willst kurz schauen, was es gibt. Dann öffnet sich ein PDF. Du zoomst, wischst, verlierst die Stelle und zoomst wieder. Irgendwann tippst du auf das nächste Suchergebnis.',
      },
      {
        typ: 'absatz',
        text: 'Genau so geht es vielen deiner Gäste. Bei vielen Restaurants, Cafés und Imbissen steht die Speisekarte nur als PDF oder als Foto auf der Website. Das ist schnell gemacht, kostet dich aber Gäste, und zwar an zwei Stellen: bei Google und am Handy. Hier erfährst du, warum das so ist und wie es besser geht.',
      },
      { typ: 'zwischentitel', text: 'Was Google von deiner Speisekarte sieht' },
      {
        typ: 'absatz',
        text: 'Google liest eine Website nicht wie ein Mensch, sondern wertet vor allem ihren Text aus. Wörter wie «Burger», «Cordon bleu» oder «vegan» auf deiner Seite helfen Google zu verstehen, was du anbietest und bei welchen Suchen dein Restaurant passt. Entscheidend ist also, in welcher Form deine Karte online steht.',
      },
      {
        typ: 'liste',
        punkte: [
          'Foto der Karte: Für Google ist das in erster Linie ein Bild. Ob die Gerichte darauf erkannt werden, ist nicht verlässlich.',
          'Eingescanntes PDF: Technisch ebenfalls ein Bild, nur in einer PDF-Hülle. Damit hast du dasselbe Problem.',
          'PDF aus Word oder einem Grafikprogramm: Hier steckt echter Text drin, und Google kann ihn grundsätzlich lesen. Dazu gleich mehr.',
        ],
      },
      {
        typ: 'absatz',
        text: 'Ist deine Karte ein Bild, passiert Folgendes: Jemand sucht «Burger Zürich». Du hast drei Burger auf der Karte, aber auf deiner Website steht das Wort «Burger» nirgends als Text. Für Google gibt es damit wenig Grund, dich bei dieser Suche zu zeigen. Der Gast landet beim Lokal zwei Strassen weiter, obwohl er bei dir genau das bekommen hätte, was er sucht.',
      },
      { typ: 'zwischentitel', text: 'Und wenn mein PDF echten Text enthält?' },
      {
        typ: 'absatz',
        text: 'Dann sieht es besser aus, aber noch nicht gut. Google kann Text-PDFs indexieren, also in die Suche aufnehmen. Manche tauchen sogar selbst in den Suchergebnissen auf. Ein paar Nachteile bleiben trotzdem:',
      },
      {
        typ: 'liste',
        punkte: [
          'Am Handy schlecht lesbar: Ein PDF ist meistens für ein A4-Blatt gestaltet, nicht für einen kleinen Bildschirm.',
          'Keine Ordnung pro Gericht: Für Google ist das PDF ein langer Textblock. Welcher Preis zu welchem Gericht gehört, ist nicht eindeutig.',
          'Ein Dokument statt Teil deiner Website: Wer direkt im PDF landet, sieht weder Öffnungszeiten noch Telefonnummer noch einen Knopf zum Reservieren.',
          'Oft veraltet: Für jede Preisänderung muss jemand das PDF neu erstellen und hochladen. Das bleibt gern liegen.',
          'Langsam: Grosse PDFs mit Fotos laden unterwegs im Mobilfunknetz spürbar länger als eine normale Seite.',
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Für die Suche in deiner Umgebung zählt vor allem, wie gut deine Website und dein ',
          { text: 'Google-Unternehmensprofil', href: '/blog/google-unternehmensprofil' },
          ' zusammenpassen. Eine Speisekarte, die als Text auf deiner Website steht, stärkt dieses Bild. Ein PDF, das irgendwo daneben liegt, trägt deutlich weniger dazu bei.',
        ],
      },
      { typ: 'zwischentitel', text: 'Das Problem am Handy' },
      {
        typ: 'absatz',
        text: 'Wer ein Restaurant sucht, ist oft unterwegs und hat nur das Handy dabei. Ein PDF heisst dort: herunterladen oder in einem eigenen Fenster öffnen, mit zwei Fingern zoomen, seitlich wischen, die Stelle wieder suchen. Jeder dieser Schritte ist eine Gelegenheit aufzugeben. Und wer aufgibt, ruft nicht an und reserviert nicht.',
      },
      {
        typ: 'absatz',
        text: 'Eine Speisekarte als Text passt sich dagegen dem Bildschirm an. Die Schrift ist ohne Zoomen lesbar, und man scrollt einfach von oben nach unten, wie auf jeder anderen Seite auch.',
      },
      { typ: 'zwischentitel', text: 'Die Lösung: deine Speisekarte als echter Text' },
      {
        typ: 'absatz',
        text: 'Mit «echtem Text» meinen wir: Die Karte ist ein fester Teil deiner Website, genau wie die Öffnungszeiten. Technisch heisst das HTML, das ist die Sprache, aus der Websites bestehen. Jedes Gericht steht mit Namen, kurzer Beschreibung und Preis da, zum Beispiel «Cheeseburger mit Pommes frites, CHF 24.50».',
      },
      {
        typ: 'liste',
        punkte: [
          'Google kann jedes Gericht lesen und deinem Restaurant zuordnen.',
          'Gäste lesen die Karte am Handy, ohne zu zoomen.',
          'Rubriken wie Vorspeisen, Hauptgänge und Desserts lassen sich direkt antippen.',
          'Hinweise wie vegetarisch, vegan oder glutenfrei stehen direkt beim Gericht.',
          'Reservation, Telefonnummer und Adresse sind nur einen Fingertipp entfernt.',
          'Eine Preisänderung ist in wenigen Minuten erledigt, ohne neues PDF.',
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Wie so eine Website für deinen Betrieb aussehen kann, erfährst du bei unseren ',
          { text: 'Websites für KMU', href: '/leistungen/webdesign-zuerich' },
          '. Dort steht auch, was eine neue Website kostet und wie lange es dauert, bis sie online ist.',
        ],
      },
      { typ: 'zwischentitel', text: 'Bonus: strukturierte Daten für Google' },
      {
        typ: 'absatz',
        text: 'Steht die Karte als Text auf der Website, lässt sie sich zusätzlich für Suchmaschinen beschriften. Das nennt sich strukturierte Daten. Dafür gibt es ein gemeinsames Vokabular namens Schema.org, das Google und andere Suchmaschinen verstehen. Im Hintergrund steht dann sinngemäss: Das ist ein Restaurant, das ist seine Speisekarte, das ist ein Gericht und das ist sein Preis.',
      },
      {
        typ: 'absatz',
        text: [
          'Deine Gäste sehen davon nichts, aber Google muss weniger raten. Eine besondere Darstellung in den Suchergebnissen ist damit nicht garantiert. Es ist aber eine saubere Grundlage, die eine Karte als Foto nicht bieten kann. Wenn du mehr darüber wissen willst, wie wir bei der Sichtbarkeit helfen, schau bei ',
          { text: 'SEO', href: '/leistungen/seo-zuerich' },
          ' vorbei.',
        ],
      },
      { typ: 'zwischentitel', text: 'Auf Wunsch kommt die Karte direkt aus der Kasse' },
      // TODO: Vor dem Veröffentlichen prüfen, ob Kassen-Anbindungen angeboten
      // werden und mit welchen Systemen. Die Formulierung sagt bewusst nichts
      // Konkretes zu, siehe Vertrag.
      {
        typ: 'absatz',
        text: 'Viele Restaurants führen ihre Gerichte und Preise ohnehin schon in der Kasse. Je nach Kassensystem lässt sich die Karte auf der Website direkt von dort übernehmen. Du änderst einen Preis an der Kasse, und die Website ist gleich mit aktuell. Es gibt keine zweite Liste mehr, die man vergessen kann. Ob das mit deiner Kasse geht, klären wir im Erstgespräch.',
      },
      { typ: 'zwischentitel', text: 'So prüfst du deine Speisekarte in 2 Minuten' },
      {
        typ: 'absatz',
        text: 'Nimm dein Handy und mach diesen kurzen Test:',
      },
      {
        typ: 'liste',
        punkte: [
          'Öffne deine Website und tippe auf die Speisekarte. Kannst du die Gerichte lesen, ohne zu zoomen?',
          'Halte den Finger auf ein Gericht, um das Wort zu markieren. Geht das nicht, ist deine Karte ein Bild.',
          'Gib bei Google «site:» und deine Adresse ein, dann ein Gericht, zum Beispiel «site:deinrestaurant.ch Cordon bleu». Findet Google nichts, kennt es dieses Gericht von deiner Website nicht.',
          'Vergleiche die Preise online mit der Karte im Lokal. Stimmen sie überein?',
          'Kannst du direkt von der Karte aus anrufen oder reservieren?',
        ],
      },
      {
        typ: 'absatz',
        text: 'Hast du mehr als einmal «nein» gesagt, lohnt sich ein genauerer Blick.',
      },
      { typ: 'zwischentitel', text: 'Fazit' },
      {
        typ: 'absatz',
        text: [
          'Ein PDF oder Foto ist der schnellste Weg, die Karte online zu bringen, aber nicht der beste. Als Text auf deiner Website findet Google deine Gerichte, Gäste lesen sie bequem am Handy, und Änderungen sind schnell gemacht. Wenn du wissen willst, wie das bei dir aussehen könnte, ',
          { text: 'melde dich für ein kostenloses Erstgespräch', href: '/kontakt' },
          '. Wir schauen uns deine aktuelle Karte an und sagen dir ehrlich, was sich lohnt.',
        ],
      },
    ],
    abschluss: {
      titel: 'Soll deine Speisekarte gefunden werden?',
      text: 'Im Erstgespräch schauen wir uns deine Website und deine Karte an. Eine Stunde, kostenlos und ohne Verpflichtung.',
      button: 'Kostenloses Erstgespräch buchen',
    },
  },
  {
    slug: 'baukasten-oder-eigene-website',
    titel: 'Baukasten oder eigene Website: Was passt zu deinem Betrieb?',
    metaTitel: 'Baukasten oder eigene Website: Was passt?',
    vorspann:
      'Wix, Squarespace und Co. versprechen eine Website in einem Nachmittag. Manchmal stimmt das sogar. Wann ein Baukasten reicht und wann er dich mehr kostet, als er spart.',
    datum: '2026-11-26',
    thema: 'Webdesign',
    bild: '/startseite/blog-baukasten.jpg',
    leistungen: ['webdesign-zuerich', 'webentwicklung'],
    inhalt: [
      {
        typ: 'absatz',
        text: 'Die Frage kommt in fast jedem Erstgespräch: Warum soll ich für eine Website bezahlen, wenn ich mir bei einem Baukasten selbst eine zusammenklicken kann? Die ehrliche Antwort ist: Manchmal solltest du genau das tun. Und manchmal ist es die teuerste Abkürzung, die du nehmen kannst.',
      },
      { typ: 'zwischentitel', text: 'Wann ein Baukasten völlig reicht' },
      {
        typ: 'absatz',
        text: 'Ein Baukasten ist gut, wenn deine Website vor allem eine digitale Visitenkarte sein soll. Ein paar Seiten, Öffnungszeiten, Kontakt, vielleicht eine Galerie. Wenn du Freude daran hast, selbst daran herumzuschrauben, und dir ein Design gefällt, das so ähnlich auch bei vielen anderen Betrieben läuft, dann bekommst du für wenig Geld ein ordentliches Ergebnis.',
      },
      {
        typ: 'liste',
        punkte: [
          'Du startest gerade erst und willst zuerst testen, ob die Idee trägt.',
          'Du hast Zeit und Lust, Texte, Bilder und Einstellungen selbst zu pflegen.',
        ],
      },
      { typ: 'zwischentitel', text: 'Wo die Grenzen liegen' },
      {
        typ: 'absatz',
        text: 'Die Grenzen zeigen sich meistens nicht am ersten Tag, sondern ein Jahr später. Dann soll plötzlich eine Online-Buchung dazu, ein Kundenbereich oder eine Anbindung an das Programm, mit dem du deine Aufträge verwaltest. Im Baukasten geht das nur, wenn der Anbieter genau diese Funktion anbietet. Gibt es sie nicht, bleibt nur ein Umweg oder ein Neuanfang.',
      },
      {
        typ: 'absatz',
        text: 'Dazu kommt die Abhängigkeit. Deine Website lebt auf der Plattform des Anbieters. Ändert er die Preise oder die Bedingungen, ziehst du mit. Ein Umzug ist selten sauber möglich: Texte und Bilder lassen sich vielleicht exportieren, das Design und der Aufbau meistens nicht.',
      },
      {
        typ: 'absatz',
        text: 'Und schliesslich das Aussehen. Baukästen arbeiten mit Vorlagen. Das ist praktisch, führt aber dazu, dass sich viele Websites zum Verwechseln ähnlich sehen. Wenn du dich in deiner Branche abheben willst, ist eine Vorlage, die tausend andere auch benutzen, ein schwieriger Start.',
      },
      { typ: 'zwischentitel', text: 'Was eine eigene Website anders macht' },
      {
        typ: 'absatz',
        text: 'Eine individuell gebaute Website startet nicht bei einer Vorlage, sondern bei deinem Betrieb. Was sollen Besucher als Erstes sehen? Was sollen sie tun, eine Anfrage schicken, anrufen, einen Termin buchen? Daraus entstehen Aufbau und Gestaltung, nicht umgekehrt.',
      },
      {
        typ: 'liste',
        punkte: [
          'Das Design passt zu deiner Marke statt zu einer Vorlage.',
          'Funktionen kommen dazu, wenn du sie brauchst, auch solche, die kein Baukasten anbietet.',
          'Ladezeit und technische Grundlagen für Suchmaschinen lassen sich gezielt optimieren.',
          'Du bist nicht an die Preispolitik einer einzelnen Plattform gebunden.',
        ],
      },
      { typ: 'zwischentitel', text: 'Die Kosten ehrlich verglichen' },
      {
        typ: 'absatz',
        text: 'Auf den ersten Blick ist der Baukasten günstiger, und das stimmt auch. Fair vergleichen lässt es sich aber nur, wenn man alles einrechnet: das monatliche Abo über mehrere Jahre, kostenpflichtige Zusatzfunktionen und vor allem die eigene Zeit. Wer abends Stunden damit verbringt, Abstände zu verschieben, bezahlt mit Zeit, die im eigenen Betrieb fehlt.',
      },
      {
        typ: 'zitat',
        text: 'Die günstigste Website ist die, die du nicht nach zwei Jahren neu bauen musst.',
      },
      { typ: 'zwischentitel', text: 'Unsere Empfehlung' },
      {
        typ: 'absatz',
        text: [
          'Wenn du eine einfache Visitenkarte brauchst und gern selbst Hand anlegst: Nimm einen Baukasten, das ist eine vernünftige Entscheidung. Wenn deine Website Kunden gewinnen soll, mit deinem Betrieb wachsen muss oder mehr können soll als informieren, lohnt sich ',
          { text: 'eine eigene Lösung', href: '/leistungen/webdesign-zuerich' },
          '. Im Zweifel hilft ein kurzes Gespräch, in dem wir ehrlich sagen, welcher Weg für dich mehr Sinn ergibt.',
        ],
      },
    ],
  },
  {
    slug: 'google-unternehmensprofil',
    titel: 'Das Google-Unternehmensprofil: die unterschätzte Visitenkarte für lokale Betriebe',
    metaTitel: 'Google-Unternehmensprofil für lokale Betriebe',
    vorspann:
      'Bevor jemand deine Website öffnet, sieht er oft dein Profil auf Google Maps. Es ist kostenlos, schnell eingerichtet und wird trotzdem von vielen Betrieben vernachlässigt.',
    datum: '2026-11-26',
    thema: 'SEO',
    bild: '/startseite/blog-google-profil.jpg',
    leistungen: ['seo-zuerich', 'webdesign-zuerich'],
    inhalt: [
      {
        typ: 'absatz',
        text: 'Wer «Coiffeur Altstetten» oder «Sanitär in meiner Nähe» sucht, bekommt von Google zuerst eine Karte mit ein paar Betrieben angezeigt. Erst darunter folgen die Websites. Diese Einträge stammen aus dem Google-Unternehmensprofil. Für lokale Betriebe ist es oft der erste Kontakt mit neuen Kunden, noch bevor sie die eigene Website sehen.',
      },
      { typ: 'zwischentitel', text: 'Was das Profil ist' },
      {
        typ: 'absatz',
        text: 'Das Unternehmensprofil, früher «Google My Business», ist ein kostenloser Eintrag, der in der Google-Suche und auf Google Maps erscheint. Er zeigt Name, Adresse, Telefonnummer, Öffnungszeiten, Fotos, Bewertungen und einen Link zur Website. Bevor das Profil öffentlich wird, prüft Google, ob es den Betrieb wirklich gibt. Je nach Fall läuft das per Post, Telefon oder kurzem Video.',
      },
      { typ: 'zwischentitel', text: 'Warum es so viel bringt' },
      {
        typ: 'absatz',
        text: 'Viele Suchen haben einen lokalen Bezug. Wer einen Handwerker, ein Restaurant oder eine Praxis sucht, will etwas in der Nähe. Genau für diese Suchen zeigt Google das Profil prominent an, oft sogar mit Route, Anruf-Knopf und Bewertungen auf einen Blick. Ein gepflegtes Profil wirkt vertrauenswürdig. Ein leeres oder veraltetes Profil wirkt, als gäbe es den Betrieb nicht mehr.',
      },
      { typ: 'zwischentitel', text: 'Die fünf Dinge, die zählen' },
      {
        typ: 'liste',
        punkte: [
          'Vollständige Angaben: Name, Adresse und Telefonnummer genau so, wie sie auch auf deiner Website stehen.',
          'Die passende Hauptkategorie: Sie entscheidet mit, bei welchen Suchen du überhaupt erscheinst.',
          'Aktuelle Öffnungszeiten, auch Feiertage und Betriebsferien.',
          'Echte Fotos: Räume, Team, Arbeit. Keine Bilder aus der Fotodatenbank.',
          'Ein Link auf deine Website, damit aus Interesse eine Anfrage werden kann.',
        ],
      },
      { typ: 'zwischentitel', text: 'Bewertungen: bitten statt hoffen' },
      {
        typ: 'absatz',
        text: 'Bewertungen sind für viele Suchende der wichtigste Teil des Profils. Zufriedene Kunden schreiben aber selten von sich aus. Frag nach einem gelungenen Auftrag einfach nach, zum Beispiel mit einem direkten Link zur Bewertung. Und antworte auf Bewertungen, auch auf kritische. Eine ruhige, sachliche Antwort auf eine schlechte Bewertung zeigt mehr Professionalität als zehn Sterne ohne Reaktion.',
      },
      {
        typ: 'zitat',
        text: 'Ein gepflegtes Profil kostet ein paar Minuten im Monat. Ein vergessenes kostet Kunden, die du nie zu Gesicht bekommst.',
      },
      { typ: 'zwischentitel', text: 'Profil und Website gehören zusammen' },
      {
        typ: 'absatz',
        text: 'Das Profil ersetzt keine Website, es führt zu ihr. Wer auf «Website» tippt, will mehr wissen: Angebot, Preise, Referenzen. Wenn dort dieselben Angaben stehen wie im Profil und die Seite auf dem Handy schnell lädt, passt das Bild zusammen. Widersprüche, etwa eine alte Adresse auf der Website, verunsichern Besucher und können auch Google verwirren.',
      },
      { typ: 'zwischentitel', text: 'So fängst du an' },
      {
        typ: 'absatz',
        text: [
          'Such zuerst nach deinem Betrieb auf Google Maps. Oft existiert schon ein Eintrag, den jemand anderes angelegt hat. Dann kannst du ihn übernehmen, statt einen neuen zu erstellen. Fülle danach alle Angaben aus, lade ein paar gute Fotos hoch und nimm dir vor, das Profil einmal im Monat kurz anzuschauen. Wenn du dabei Unterstützung willst, helfen wir dir ',
          { text: 'als Webagentur in Zürich', href: '/webagentur-zuerich' },
          ' gern, ',
          { text: 'das Profil sauber aufzusetzen', href: '/leistungen/seo-zuerich' },
          ' und mit deiner Website abzustimmen.',
        ],
      },
    ],
  },
]

/** Neueste zuerst. */
export const artikelNachDatum = [...artikel].sort((a, b) =>
  b.datum.localeCompare(a.datum)
)

/** Artikel zu einer Leistungsseite, neueste zuerst. */
export function artikelZuLeistung(slug: string): Artikel[] {
  return artikelNachDatum.filter((a) => a.leistungen.includes(slug))
}

export function artikelBySlug(slug: string): Artikel | undefined {
  return artikel.find((a) => a.slug === slug)
}

export function artikelSlugs(): string[] {
  return artikel.map((a) => a.slug)
}

/** «2026-11-25» → «25. November 2026». */
export function datumLang(datum: string): string {
  return new Date(`${datum}T12:00:00`).toLocaleDateString('de-CH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

/** Text ohne Links, z. B. zum Zählen der Wörter. */
export function klartext(text: Text): string {
  if (typeof text === 'string') return text
  return text.map((teil) => (typeof teil === 'string' ? teil : teil.text)).join('')
}

/** Grobe Lesezeit bei rund 200 Wörtern pro Minute, mindestens eine Minute. */
export function lesezeit(a: Artikel): number {
  const woerter = a.inhalt
    .flatMap((b) => (b.typ === 'liste' ? b.punkte : [klartext(b.text)]))
    .join(' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.round(woerter / 200))
}
