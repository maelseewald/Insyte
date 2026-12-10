/**
 * Blogartikel. Ein neuer Artikel ist ein neuer Eintrag in `artikel`:
 * Übersicht, Detailseite und Sitemap lesen alle von hier.
 *
 * Der Inhalt besteht aus Blöcken statt aus Markdown. So braucht es keinen
 * Parser, und jeder Block bekommt genau die Gestaltung aus den
 * Design-Standards.
 */

import { formatPreis, leistungBySlug, STUNDENSATZ } from '@/lib/leistungen'

/**
 * Einstiegspreis einer Leistung für den Fliesstext. Aus lib/leistungen.ts
 * gelesen, damit ein geänderter Preis nicht in alten Artikeln stehen bleibt.
 */
function preis(slug: string): string {
  const betrag = leistungBySlug(slug)?.preisAb
  if (betrag == null) throw new Error(`Kein Einstiegspreis für ${slug}`)
  return formatPreis(betrag)
}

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
   * Die erste ist die Lösung: Sie steht als Karte am Ende des Artikels.
   */
  leistungen: string[]
  inhalt: Block[]
  /** Eigener Abschluss-Banner. Ohne Angabe gilt der allgemeine. */
  abschluss?: { titel: string; text: string; button?: string }
}

const artikel: Artikel[] = [
  {
    slug: 'speisekarte-pdf-google',
    titel: 'Speisekarte online: Warum ein PDF dich Gäste kostet',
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
    titel: 'Website selber machen oder machen lassen? Baukasten und eigene Website im Vergleich',
    metaTitel: 'Website selber machen oder machen lassen?',
    vorspann:
      'Wix, Squarespace und Co. versprechen eine Website in einem Nachmittag. Manchmal stimmt das sogar. Wann du deine Website selber machen kannst und wann der Baukasten dich mehr kostet, als er spart.',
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
    titel: 'Firma bei Google eintragen: So richtest du dein Unternehmensprofil ein',
    metaTitel: 'Firma bei Google eintragen: Unternehmensprofil erstellen',
    vorspann:
      'Bevor jemand deine Website öffnet, sieht er oft dein Profil auf Google Maps. So trägst du deine Firma bei Google ein: kostenlos, schnell eingerichtet und trotzdem von vielen Betrieben vernachlässigt.',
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
  {
    slug: 'website-kosten-schweiz',
    titel: 'Was kostet eine Website in der Schweiz? Einmalige und monatliche Kosten',
    metaTitel: 'Was kostet eine Website in der Schweiz?',
    vorspann:
      'Von ein paar hundert bis zu mehreren zehntausend Franken ist alles möglich. Wovon der Preis abhängt, welche laufenden Kosten dazukommen und was eine Website bei uns kostet.',
    datum: '2026-12-10',
    thema: 'Kosten',
    // Foto: Dimitri Karastelev auf Unsplash (ZH4FUYiaczY), Unsplash-Lizenz.
    bild: '/startseite/blog-website-kosten.jpg',
    leistungen: ['webdesign-zuerich', 'wartung-support'],
    inhalt: [
      {
        typ: 'absatz',
        text: '«Was kostet eine Website?» ist ein bisschen wie «Was kostet ein Auto?». Die ehrliche Antwort lautet: Es kommt darauf an. Das hilft dir allerdings wenig, wenn du ein Budget planen musst. Deshalb zeigen wir hier, in welchem Rahmen sich die Preise in der Schweiz bewegen, was den Preis treibt und welche Kosten nach dem Start noch dazukommen. Am Schluss nennen wir auch unsere eigenen Preise, damit du einen konkreten Anhaltspunkt hast.',
      },
      { typ: 'zwischentitel', text: 'Drei Wege zur Website und was sie ungefähr kosten' },
      {
        typ: 'liste',
        punkte: [
          'Baukasten, selbst gemacht: Anbieter wie Wix, Squarespace oder Jimdo kosten meist einen zweistelligen Betrag pro Monat. Der grösste Posten ist aber deine eigene Zeit für Aufbau, Texte und Pflege.',
          'Freelancer oder kleine Agentur: Eine Firmenwebsite mit einigen Seiten liegt in der Schweiz meist im tiefen bis mittleren vierstelligen Bereich, je nach Umfang und Anspruch.',
          'Grössere Agentur: Mit Workshops, Konzept, Fotoshooting und vielen Unterseiten ist man schnell im fünfstelligen Bereich. Das kann sich lohnen, ist für die meisten KMU aber mehr als nötig.',
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Ob ein Baukasten für dich reicht, hängt weniger am Budget als daran, was die Website leisten soll. Die Vor- und Nachteile haben wir im Artikel ',
          { text: 'Baukasten oder eigene Website', href: '/blog/baukasten-oder-eigene-website' },
          ' ausführlich verglichen.',
        ],
      },
      { typ: 'zwischentitel', text: 'Wovon der Preis abhängt' },
      {
        typ: 'liste',
        punkte: [
          'Umfang: Drei Seiten mit Angebot, Über uns und Kontakt sind etwas anderes als dreissig Seiten mit Unterleistungen, Referenzen und Blog.',
          'Inhalte: Bringst du Texte und Fotos mit, oder müssen sie erst entstehen? Texte schreiben und Bilder organisieren ist oft mehr Arbeit als die Gestaltung.',
          'Funktionen: Ein Kontaktformular ist schnell eingebaut. Online-Buchungen, ein Shop oder ein Kundenbereich sind eigene kleine Projekte.',
          'Sprachen: In der Schweiz häufig ein Thema. Jede zusätzliche Sprache heisst Übersetzung, eigene Adressen und doppelte Pflege.',
          'Design: Eine angepasste Vorlage ist günstiger als eine Gestaltung, die von deinem Betrieb ausgeht. Dafür sieht sie auch so aus wie viele andere.',
        ],
      },
      {
        typ: 'absatz',
        text: 'Der am meisten unterschätzte Punkt sind die Inhalte. Viele Projekte verzögern sich nicht wegen der Technik, sondern weil Texte fehlen oder niemand weiss, welche Fotos verwendet werden dürfen. Wer das früh klärt, spart Zeit und Geld.',
      },
      { typ: 'zwischentitel', text: 'Die laufenden Kosten, die oft vergessen gehen' },
      {
        typ: 'absatz',
        text: 'Eine Website ist kein einmaliger Kauf wie ein Drucker. Sie läuft auf einem Server, braucht Aktualisierungen und ändert sich mit deinem Betrieb. Diese Posten solltest du einplanen:',
      },
      {
        typ: 'liste',
        punkte: [
          'Domain: Eine .ch-Adresse kostet je nach Anbieter rund zehn bis zwanzig Franken pro Jahr.',
          'Hosting: Der Speicherplatz, auf dem deine Website läuft. Je nach Anbieter und Anforderungen ein paar Franken bis ein mittlerer zweistelliger Betrag pro Monat.',
          'Aktualisierungen und Sicherheit: Software veraltet. Wer nie aktualisiert, riskiert Sicherheitslücken und eine Seite, die irgendwann nicht mehr richtig funktioniert.',
          'Änderungen: Neue Preise, ein neues Teammitglied, geänderte Öffnungszeiten. Kleinigkeiten, die sich über ein Jahr summieren.',
          'E-Mail-Postfächer: Laufen oft über einen separaten Anbieter und kosten extra.',
        ],
      },
      { typ: 'zwischentitel', text: 'Woran du ein faires Angebot erkennst' },
      {
        typ: 'liste',
        punkte: [
          'Der Umfang ist klar beschrieben: welche Seiten, welche Funktionen, wie viele Korrekturrunden.',
          'Der Preis steht schriftlich fest, bevor die Arbeit beginnt.',
          'Es ist geregelt, was nach dem Start passiert und was Wartung und Änderungen kosten.',
          'Die Domain läuft auf deinen Namen, nicht auf den der Agentur.',
          'Es steht drin, welche Rechte du an Website und Inhalten bekommst.',
        ],
      },
      {
        typ: 'zitat',
        text: 'Teuer ist nicht die Website mit dem höchsten Preis, sondern die, die keine Anfragen bringt.',
      },
      { typ: 'zwischentitel', text: 'Was eine Website bei uns kostet' },
      {
        typ: 'absatz',
        text: [
          `Damit du nicht nur Bandbreiten bekommst: Eine individuell gestaltete Website mit drei bis fünf Seiten beginnt bei uns bei ${preis('webdesign-zuerich')}, einmalig. Alles dazu steht auf der Seite `,
          { text: 'Webdesign in Zürich', href: '/leistungen/webdesign-zuerich' },
          '. Was es bei dir genau kostet, hängt am Umfang. Das klären wir im Erstgespräch, bevor du etwas unterschreibst.',
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Für den Betrieb danach gibt es ',
          { text: `Wartung und Support ab ${preis('wartung-support')} pro Monat`, href: '/leistungen/wartung-support' },
          `. Darin sind Hosting, Aktualisierungen, Sicherung und eine Stunde Arbeit pro Monat enthalten. Jede weitere Stunde kostet ${formatPreis(STUNDENSATZ)}, und zwar erst nach Absprache. Die Wartung ist monatlich kündbar.`,
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Soll deine Website mehr können als informieren, etwa Buchungen entgegennehmen oder einen Kundenbereich bieten, geht es in Richtung ',
          { text: 'Webentwicklung', href: '/leistungen/webentwicklung' },
          `. Dort beginnen die Preise bei ${preis('webentwicklung')}, mit einer Offerte zum Festpreis nach dem Erstgespräch.`,
        ],
      },
      { typ: 'zwischentitel', text: 'Fazit' },
      {
        typ: 'absatz',
        text: 'Eine gute Website für ein KMU muss kein Vermögen kosten. Wichtiger als der tiefste Preis ist, dass Umfang, laufende Kosten und Rechte von Anfang an klar sind. Dann gibt es nach dem Start keine Überraschungen, und die Website kann tun, wofür du sie bezahlt hast: dir Kunden bringen.',
      },
    ],
    abschluss: {
      titel: 'Was würde deine Website kosten?',
      text: 'Im Erstgespräch klären wir Umfang und Preis. Eine Stunde, kostenlos und ohne Verpflichtung.',
      button: 'Kostenloses Erstgespräch buchen',
    },
  },
  {
    slug: 'website-erneuern',
    titel: 'Website erneuern: Sieben Zeichen, dass deine Seite in die Jahre gekommen ist',
    metaTitel: 'Website erneuern: 7 Zeichen und Checkliste für den Neustart',
    vorspann:
      'Eine Website altert leise. Woran du merkst, dass sie dich Anfragen kostet, und worauf du beim Neustart achten musst, damit deine Plätze bei Google nicht verloren gehen.',
    datum: '2026-12-10',
    thema: 'Webdesign',
    // Foto: Irving Yu auf Unsplash (jKb0ilpMBlA), Unsplash-Lizenz.
    bild: '/startseite/blog-website-erneuern.jpg',
    leistungen: ['webdesign-zuerich', 'seo-zuerich'],
    inhalt: [
      {
        typ: 'absatz',
        text: 'Kaum jemand schaut sich die eigene Website regelmässig an. Sie ist halt da, seit Jahren. Deine Kunden schauen sie sich aber an, oft bevor sie überhaupt Kontakt aufnehmen. Und sie vergleichen sie mit den Seiten deiner Konkurrenz. Wenn deine Website dabei schlecht wegkommt, merkst du davon nichts: Die Anfrage kommt einfach nicht.',
      },
      { typ: 'zwischentitel', text: 'Sieben Zeichen, dass es Zeit ist' },
      {
        typ: 'liste',
        punkte: [
          'Am Handy musst du zoomen: Die Seite ist für grosse Bildschirme gebaut, Text und Knöpfe sind auf dem Handy zu klein.',
          'Sie lädt langsam: Wer unterwegs mehrere Sekunden auf eine Seite wartet, tippt auf das nächste Suchergebnis.',
          'Angaben sind veraltet: Alte Preise, ehemalige Mitarbeitende, Öffnungszeiten von vor zwei Jahren. Und niemand weiss mehr genau, wie man sie ändert.',
          'Der Browser warnt «Nicht sicher»: Die Seite läuft ohne verschlüsselte Verbindung. Das schreckt Besucher ab und wird von Google schlechter bewertet.',
          'Das Design wirkt älter als dein Betrieb: Du hast dich weiterentwickelt, deine Website nicht.',
          'Über die Website kommen kaum Anfragen: Besucher sind da, aber niemand ruft an oder schreibt.',
          'Die Technik ist verwaist: Erweiterungen ohne Updates, und wer die Seite damals gebaut hat, ist nicht mehr erreichbar.',
        ],
      },
      {
        typ: 'absatz',
        text: 'Ein einzelnes Zeichen ist noch kein Grund für eine neue Website. Treffen drei oder mehr zu, kostet dich die alte Seite wahrscheinlich mehr, als eine neue kosten würde. Nur siehst du diese Kosten nicht auf einer Rechnung, sondern in Anfragen, die nie ankommen.',
      },
      { typ: 'zwischentitel', text: 'Auffrischen oder neu bauen?' },
      {
        typ: 'absatz',
        text: 'Nicht jede alte Website muss weg. Ist die Technik solide, funktioniert die Seite am Handy und sind nur Texte und Bilder in die Jahre gekommen, reicht oft eine Auffrischung. Ist dagegen die Grundlage das Problem, also langsam, nicht fürs Handy gebaut oder nicht mehr aktualisierbar, wird jede Ausbesserung zum Flickwerk. Dann ist ein Neustart meist die günstigere Lösung.',
      },
      { typ: 'zwischentitel', text: 'Der häufigste Fehler beim Neustart' },
      {
        typ: 'absatz',
        text: 'Google kennt die Adressen deiner alten Website, und andere Seiten verlinken darauf. Bekommt die neue Website eine andere Struktur, landen diese Adressen plötzlich im Leeren. Besucher sehen eine Fehlerseite, und Google verliert die Verbindung zwischen alter und neuer Seite. Platzierungen, die über Jahre gewachsen sind, können so innert Wochen verschwinden.',
      },
      {
        typ: 'absatz',
        text: [
          'Die Lösung heisst Weiterleitung: Jede alte Adresse zeigt dauerhaft auf die passende neue Seite. Für Besucher passiert das unsichtbar, und Google überträgt den Wert der alten Seite auf die neue. Mehr dazu, wie Websites bei Google gut dastehen, findest du auf unserer Seite zu ',
          { text: 'SEO in Zürich', href: '/leistungen/seo-zuerich' },
          '.',
        ],
      },
      { typ: 'zwischentitel', text: 'Checkliste für den Neustart' },
      {
        typ: 'liste',
        punkte: [
          'Alle alten Adressen auflisten, zum Beispiel aus der Sitemap oder der Google Search Console.',
          'Inhalte sichten: Was bleibt, was wird zusammengelegt, was fällt weg?',
          'Für jede alte Adresse eine Weiterleitung auf die passende neue Seite einrichten.',
          'Nach dem Start die neue Sitemap in der Google Search Console einreichen.',
          'Den Link im Google-Unternehmensprofil und in Verzeichnissen wie local.ch prüfen.',
          'In den ersten Wochen nach dem Start beobachten, ob Fehlerseiten oder Einbrüche auftauchen.',
        ],
      },
      {
        typ: 'zitat',
        text: 'Eine neue Website soll dort weitermachen, wo die alte gut war, und nicht bei null anfangen.',
      },
      { typ: 'zwischentitel', text: 'So machen wir es' },
      {
        typ: 'absatz',
        text: [
          'Wenn wir deine ',
          { text: 'neue Website gestalten', href: '/leistungen/webdesign-zuerich' },
          ', richten wir die Weiterleitungen von deiner alten Website gleich mit ein. In der Regel ist die neue Seite in zwei bis vier Wochen online. Bist du unsicher, ob sich ein Neustart lohnt, schauen wir uns deine aktuelle Website im Erstgespräch an und sagen dir ehrlich, ob Auffrischen reicht.',
        ],
      },
    ],
  },
  {
    slug: 'vereinswebsite',
    titel: 'Website für Vereine: Was eine gute Vereinshomepage braucht',
    vorspann:
      'Mitglieder, Eltern, Sponsoren und Neue suchen auf der Vereinsseite ganz verschiedene Dinge. Was wirklich draufgehört und wie die Seite aktuell bleibt, auch wenn der Vorstand wechselt.',
    datum: '2026-12-10',
    thema: 'Vereine',
    // Foto: Abigail Keenan auf Unsplash (8-s5QuUBtyM), Unsplash-Lizenz.
    bild: '/startseite/blog-vereinswebsite.jpg',
    leistungen: ['webdesign-zuerich', 'wartung-support'],
    inhalt: [
      {
        typ: 'absatz',
        text: 'Viele Vereinswebsites entstehen gleich: Ein engagiertes Mitglied baut sie in der Freizeit, und eine Weile läuft alles gut. Dann zieht die Person weg oder tritt aus dem Vorstand zurück, und niemand weiss mehr, wie man die Seite ändert. Ein paar Jahre später stehen dort noch die Trainingszeiten von damals und ein Sponsor, den es nicht mehr gibt.',
      },
      {
        typ: 'absatz',
        text: 'Dabei ist die Website für einen Verein wichtiger, als viele denken. Wer neu in ein Quartier zieht und für sich oder sein Kind einen Verein sucht, sucht zuerst im Internet. Was er dort findet, entscheidet mit, ob er zum Schnuppertraining kommt.',
      },
      { typ: 'zwischentitel', text: 'Wer deine Vereinsseite besucht' },
      {
        typ: 'liste',
        punkte: [
          'Interessierte: Gibt es eine Gruppe für mich oder mein Kind? Wann und wo wird trainiert? Wie kann ich mitmachen?',
          'Mitglieder und Eltern: Trainingszeiten, Spielplan, Absagen, Kontakt zur Trainerin oder zum Trainer.',
          'Sponsoren und Gönner: Wie sichtbar ist mein Engagement? An wen wende ich mich?',
          'Gemeinde, Verband und Presse: Wer ist im Vorstand, und wie erreiche ich den Verein?',
        ],
      },
      { typ: 'zwischentitel', text: 'Was auf jede Vereinsseite gehört' },
      {
        typ: 'liste',
        punkte: [
          'Die Mannschaften oder Gruppen mit Trainingszeiten und Ort, gut auffindbar.',
          'Ein klarer Weg zum Mitmachen, zum Beispiel eine Anfrage für ein Schnuppertraining direkt auf der Startseite.',
          'News und Termine, aber nur, wenn sie auch gepflegt werden. Eine leere Newsseite wirkt schlechter als keine.',
          'Sponsoren mit Logo und Link. Das ist für sie ein echter Gegenwert und ein Argument bei der nächsten Anfrage.',
          'Vorstand und Kontakt mit Funktion, damit Anfragen bei der richtigen Person landen.',
          'Mitgliederbeiträge und Statuten. Hier ist ein PDF zum Herunterladen völlig in Ordnung.',
          'Fotos von Training, Spielen und Anlässen. Nichts zeigt besser, wie es im Verein zugeht.',
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Ein Tipp zu Trainingszeiten: Stell sie als Text auf die Seite, nicht als Bild oder PDF. Dann findet Google sie, und am Handy sind sie ohne Zoomen lesbar. Warum das so viel ausmacht, erklären wir am Beispiel von Restaurants im Artikel ',
          { text: 'Speisekarte als PDF', href: '/blog/speisekarte-pdf-google' },
          '. Für Trainingspläne gilt dasselbe.',
        ],
      },
      { typ: 'zwischentitel', text: 'Mehrsprachig: in der Schweiz oft ein Muss' },
      {
        typ: 'absatz',
        text: 'Viele Vereine in der Schweiz sind mehrsprachig, sei es wegen der Landessprachen oder weil sie von einer Gemeinschaft gegründet wurden, die eine eigene Sprache mitgebracht hat. Dann sollte auch die Website beide Sprachen sprechen. Wichtig ist, dass jede Sprache eine eigene, vollständige Fassung bekommt und nicht nur ein paar übersetzte Sätze.',
      },
      { typ: 'zwischentitel', text: 'Ein Beispiel aus Zürich-Altstetten' },
      {
        typ: 'absatz',
        text: [
          'Für den Fussballverein ',
          { text: 'US Avellino Zurigo', href: '/projekte/us-avellino-zurigo' },
          ' haben wir eine solche Seite umgesetzt. Der Verein spielt seit 2003 in Zürich-Altstetten und hat sieben Mannschaften, von der 5. Liga bis zu den E-Junioren. Auf der Website stehen die Mannschaften mit eigenen Seiten, News, Sponsoren und Gönner, Fotos, Events und das Trainingslager. Wer neu dazukommen will, fragt das Schnuppertraining direkt auf der Startseite an. Die ganze Seite gibt es auf Deutsch und auf Italienisch.',
        ],
      },
      { typ: 'zwischentitel', text: 'Damit die Seite nicht mit dem Vorstand verschwindet' },
      {
        typ: 'liste',
        punkte: [
          'Die Domain auf den Verein registrieren, nicht auf eine Privatperson.',
          'Zugänge schriftlich festhalten und mindestens zwei Personen im Verein geben.',
          'Inhalte wie News und Termine so aufsetzen, dass sie auch ohne Technikkenntnisse geändert werden können.',
          'Klären, wer Aktualisierungen und Sicherungen übernimmt, wenn die Seite einmal online ist.',
        ],
      },
      {
        typ: 'absatz',
        text: [
          'Wenn dein Verein eine neue Website braucht, schau dir an, wie wir bei ',
          { text: 'Webdesign', href: '/leistungen/webdesign-zuerich' },
          ' arbeiten. Und wenn sich danach niemand im Verein um Technik kümmern soll, übernehmen wir das mit ',
          { text: 'Wartung und Support', href: '/leistungen/wartung-support' },
          '.',
        ],
      },
    ],
    abschluss: {
      titel: 'Braucht dein Verein eine neue Website?',
      text: 'Im Erstgespräch schauen wir, was dein Verein braucht und was es kostet. Eine Stunde, kostenlos und ohne Verpflichtung.',
      button: 'Kostenloses Erstgespräch buchen',
    },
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
