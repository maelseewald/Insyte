# Insyte-Website

Website der Webagentur Insyte (insyte.ch). Next.js 14 (App Router), Tailwind,
TypeScript. Alle Texte auf Deutsch (Schweiz, «ss» statt «ß»).

Weitere Regeln: `docs/design-standards.md` (Farben, Schrift, Buttons,
Animation) und `docs/seo.md` (Suchbegriffe, strukturierte Daten).

## Arbeitsweise

- Antworten an Mael immer auf Deutsch.
- In Website-Texten keine Gedankenstriche (–, —). Komma, Punkt oder Doppelpunkt
  verwenden.
- Nichts versprechen, was der Vertrag nicht deckt.
- Nicht behaupten, etwas sei «von Hand gebaut»: die Umsetzung läuft
  KI-gestützt.
- Geschäftsunterlagen (Verträge, Offerten) nie ins Repo, es ist öffentlich.
- Den Dev-Server nicht mit `next build` im Projektordner stören: zum Testen
  eine Kopie im Scratchpad bauen.

## Aufbau des Codes

```
app/                    Seiten (eine page.tsx pro Route) und Vorschaubilder
components/
  layout/               Navbar, Footer, SmoothScroll: auf jeder Seite
  bausteine/            Wiederverwendbare Abschnitte für alle Seiten
    SeitenKopf          Kopf mit Vollbild-Foto (Leistungen, FAQ, Team …)
    SeitenTitel         Heller Kopf ohne Foto (Blog, Rechtliches)
    AbschnittTitel      Grünes Stichwort + grosse Überschrift
    TextAbschnitt       Titel links (stehend), Inhalt rechts; Fliesstext
    ArtikelKarte        Karte eines Blogartikels
    AusDemBlog          Passende Artikel am Seitenende
    Wischliste          Karten auf dem Handy seitlich wischen, mit Punkten
    Ablauf              Nummerierte Schritte mit Foto
    LoesungsKarte       Passende Leistung am Ende eines Blogartikels
    Abschluss           Dunkles Bildbanner mit Aufforderung, Seitenende
    Einblenden          Einblenden beim Scrollen
  startseite/           Abschnitte, die nur auf der Startseite vorkommen
  sections/             Grössere Abschnitte einzelner Seiten
    leistung/           Teile der Leistungsseiten
  ui/                   Kleine Bausteine: ArrowIcon, Haken, BildBadge,
                        JsonLd, FaqListe, Skizzen
lib/                    Daten und Helfer, keine Darstellung
  leistungen.ts         Alle Texte, Preise und Bilder der Leistungsseiten
  leistungsgruppen.ts   Die drei Kernleistungen (Startseite, /leistungen)
  blog.ts               Alle Blogartikel
  projects.ts           Alle Projekte
  schema.ts             Strukturierte Daten (Brotkrumen, FAQ)
  motion.ts             Animationshelfer (heroReveal, fadeInUp)
  site.ts               Domain, Firma, Kontaktdaten
public/startseite/      Fotos für Seiten, Leistungen und Blog
public/projekte/        Projektbilder
```

### Regeln für Code

- **Inhalte gehören in `lib/`, nicht in Komponenten.** Ein neuer Artikel, ein
  neues Projekt oder ein geänderter Preis ist ein Eintrag in der Datendatei,
  Seiten und Sitemap lesen von dort.
- **Erst nachschauen, ob es den Baustein schon gibt**, bevor neues Markup
  entsteht. Ein Muster, das an zwei Stellen gebraucht wird, wird ein
  Baustein in `components/bausteine/` oder `components/ui/`.
- **Eine Seite setzt nur zusammen.** Grosse Abschnitte (mehr als etwa 40
  Zeilen JSX) kommen in eine eigene Komponente unter `components/sections/`.
- Pfeil mit Hover-Bewegung: `<ArrowIcon bewegt />` im Element mit `group`.
- Haken vor Listenpunkten: `<Haken />`. Pille auf Fotos: `<BildBadge>`.
- Strukturierte Daten: `brotkrumenSchema` und `faqSchema` aus `lib/schema.ts`,
  ausgeben mit `<JsonLd daten={[…]} />`.
- Seitenköpfe blenden mit `.hero-in` + `heroReveal()` ein, alles darunter mit
  `<Einblenden>`.
- Farben nur als Tokens (`wald`, `nacht`, `gruen`, `salbei`, `sand`, `erde`,
  `leinen`), nie als Hex-Wert im Markup.
- Kommentare auf Deutsch, sie erklären das Warum.
- Nach Änderungen: `npx tsc --noEmit -p .` muss ohne Fehler durchlaufen.

## Bilder

**Echte Fotos haben Vorrang** (Entscheid vom 04.12.2026): KI-generierte
Bilder wirken auf einer Agenturseite unecht. Reihenfolge:

1. Eigene Fotos von Mael (Arbeit, Arbeitsplatz, Kunden, Zürich).
2. Echte Fotos von Unsplash (kostenlos, Unsplash-Lizenz). Über die
   Unsplash-Website suchen, nur Bilder ohne «Unsplash+» nehmen, über den
   offiziellen Download-Link laden und Fotograf plus Foto-ID als Kommentar
   neben `bild` vermerken.
3. ChatGPT-Bilder nur noch übergangsweise, wenn nichts Echtes passt.

**TODO: KI-Bilder durch echte Fotos ersetzen.** Noch generiert sind:
- Leistungsseiten: `leistung-webdesign`, `leistung-webentwicklung`,
  `leistung-software`, `leistung-seo`, `leistung-wartung`
- Blog: `blog-speisekarte`, `blog-baukasten`, `blog-google-profil`
- Projekt: `us-avellino-huddle` (am besten ein echtes Foto vom Verein)
Bei jeder Session, die Bilder berührt, Mael daran erinnern. Erledigte
Einträge hier streichen.

Alle Fotos sollen trotzdem zusammenpassen: eher Abendlicht, gedämpft, ruhige
Fläche unten links für Text. Die Prompts unten gelten für den Fall 3.

**Wenn Mael ein neues Bild braucht** (neuer Blogartikel, neues Projekt, neue
Leistung, «mach den Prompt»): sofort den passenden Prompt unten liefern,
also Grundstil plus Motiv, und das Motiv aus dem Inhalt ableiten (Artikeltext,
Projektbeschreibung). Dazu den Dateinamen vorschlagen.

**Wenn Mael sagt, die Bilder liegen im Download:**

1. `ls -lt ~/Downloads | head` und die neuesten Bilder ansehen (verkleinerte
   Vorschau im Scratchpad). Prüfen: passt das Motiv, ist es 3:2, kein Text,
   kein Logo?
2. Bei mehreren Bildern die Dateien einzeln mit vollem Namen ansprechen.
   Achtung: zsh-Arrays zählen ab 1.
3. Als JPEG (Qualität 85) nach `public/startseite/` bzw. `public/projekte/`
   speichern, Namen nach dem Schema unten.
4. In der Datendatei eintragen (`bild` in `lib/leistungen.ts`, `lib/blog.ts`
   oder `lib/projects.ts`). Vorschaubilder (`opengraph-image.tsx`) lesen das
   Feld mit, nur bei Übersichtsseiten ist das Foto fest eingetragen.
5. Wurde eine Datei unter gleichem Namen ersetzt: `.next/cache/images`
   leeren, sonst zeigt der Dev-Server das alte Bild.
6. Im Browser prüfen, ob Text auf dem Bild lesbar ist.

**Einheitlichkeit:** Ein Thema hat überall dasselbe Bild. Leistungsbilder
stehen nur in `lib/leistungen.ts`; `lib/leistungsgruppen.ts`, die Karten
«Weitere Leistungen» und die Vorschaubilder übernehmen sie von dort. Nie ein
zweites Bild für dieselbe Leistung oder denselben Artikel eintragen.

| Wofür | Ordner | Dateiname | Wo gezeigt |
|---|---|---|---|
| Leistung | `public/startseite/` | `leistung-<kurzname>.jpg` | Vollbild-Kopf (Text unten links), Karten |
| Blogartikel | `public/startseite/` | `blog-<kurzname>.jpg` | Karte 4:3 mit Thema-Pille oben links, Vorschaubild |
| Projekt | `public/projekte/` | `<projekt-id>-<motiv>.jpg` | Vollbild-Kopf (Titel unten links), Karte 16:10 |

### Grundstil (jedem Prompt voranstellen)

```
Fotorealistisches Foto im Querformat 3:2, so hoch aufgelöst wie möglich.
Ruhige, hochwertige Editorial-Stimmung, warmes Abendlicht oder blaue
Stunde, gedämpft und leicht dunkel, geringe Schärfentiefe. Farbwelt: tiefes
Waldgrün (#1A2616), fast schwarzes Grün (#0C1411), warmes Sandbeige
(#F6F3EE), zartes Salbeigrün (#D6EDE0). Echte Materialien: dunkles Holz,
Leinen, Keramik, Glas, Beton. Keine grellen Farben, kein Blau-Lila-Tech-Look.
Keine erkennbaren Gesichter. Kein Text, keine Buchstaben, keine Logos, keine
lesbaren Bildschirminhalte: Bildschirme zeigen nur unscharfe Flächen.
Gleicher Look wie eine Serie: als wären alle Bilder vom selben Fotografen
am selben Abend aufgenommen.
```

### Zusatz je Art

**Leistung** (Vollbild-Kopf, weisser Titel unten links):
```
Das Hauptmotiv liegt in der oberen Bildhälfte, mittig bis rechts. Die untere
Hälfte und der linke untere Bereich bleiben ruhig und dunkel, weil dort
später weisser Text darüberliegt.
Motiv: <ein Arbeitsplatz, Gegenstand oder Ort, der die Leistung zeigt>
```

**Blogartikel** (Karte mit Thema-Pille oben links):
```
Das Hauptmotiv sitzt in der Bildmitte, die obere linke Ecke bleibt ruhig.
Motiv: <eine konkrete Alltagsszene aus der Branche des Artikels, die das
Thema zeigt, z. B. Restaurant mit Handy-Speisekarte für einen Artikel über
Speisekarten>
```

**Projekt** (Stimmungsbild, kein Screenshot: die Website kann man live
ansehen, das Bild soll ein Gefühl für den Kunden vermitteln):
```
Leichtes analoges Filmkorn, Stil einer Reportage. Das Motiv sitzt in der
oberen Bildhälfte rechts der Mitte. Unten links bleibt eine ruhige, dunkle
Fläche, weil dort der weisse Projektname darüberliegt.
Kein Logo, kein Wappen, keine Aufdrucke.
Motiv: <die Welt des Kunden in einem Moment, der zeigt, wofür er steht,
z. B. Fussballverein: Mannschaft im Kreis unter Flutlicht>
```

### Bisherige Motive (als Referenz für die Serie)

- Webdesign: Designstudio mit Blick über Zürcher Dächer
- Webentwicklung: Coding-Arbeitsplatz am Abend, Schreibtischlampe
- Individuelle Software: Tablet und Laptop mit Dashboards, dunkler Holztisch
- SEO: Arbeitsplatz am Fenster, Zürcher Tram draussen
- Wartung & Support: Serverraum mit grünen Statuslichtern
- Blog Speisekarte: Restaurant, Hand mit Handy-Speisekarte
- Blog Baukasten: Holzbausteine neben Laptop mit eigener Website
- Blog Google-Profil: Bäckerei in der Altstadtgasse, Handy mit Karte
- US Avellino Zurigo: Mannschaft im Kreis unter Flutlicht, Herbstnebel

## Blog

Ein neuer Artikel ist ein Eintrag in `lib/blog.ts`. Übersicht, Detailseite,
Sitemap und Vorschaubild lesen von dort.

- `slug`: Kleinbuchstaben, Ziffern, Bindestriche; wird zu `/blog/<slug>`.
- `titel`: so formuliert, wie jemand sein Problem bei Google eintippt
  (vorher die Google-Vorschläge prüfen, siehe `docs/seo.md` Teil 3), der
  Suchbegriff steht vorne. Nicht so, wie wir das Thema nennen würden.
- `vorspann`: ein bis zwei Sätze, ist zugleich die Meta-Description.
- `datum`: `YYYY-MM-DD`. `thema`: ein Stichwort (Webdesign, SEO,
  Gastronomie …), erscheint als Pille auf dem Bild.
- `bild`: **Pflicht**, ein eigenes Bild nach den Bildregeln oben
  (`blog-<kurzname>.jpg`). Kein Bild eines anderen Artikels oder einer
  Leistung wiederverwenden. Beim Anlegen eines Artikels gleich den
  Bild-Prompt liefern.
- `inhalt`: Blöcke (`absatz`, `zwischentitel`, `liste`, `zitat`), kein
  Markdown. Links im Text als `{ text, href }`, interne Pfade beginnen mit `/`.
- `leistungen`: **Pflicht**, die Slugs der passenden Leistungsseiten. Die
  **erste** ist die Lösung zum Problem des Artikels: Sie erscheint am Ende
  als Karte «Die Lösung» mit Link auf das Angebot. Also bewusst wählen.
  Passt der Artikel zu einer Landingpage, seinen Slug dort unter `artikel`
  in `lib/standorte.ts` eintragen. Dort
  erscheint der Artikel unter «Aus dem Blog» und bekommt so interne Links.
- Jeder Artikel verlinkt im Text auf mindestens eine passende Leistungsseite.
- `abschluss` nur, wenn der Artikel eine eigene Aufforderung braucht.

## Projekte

Ein neues Projekt ist ein Eintrag in `lib/projects.ts`. Nur echte
Kundenprojekte, keine erfundenen Zahlen oder Ergebnisse. `liveUrl` zeigt auf
die echte Domain des Kunden, sobald sie online ist. Bild nach den Bildregeln
oben: Stimmungsbild, kein Screenshot.

## SEO

Ziel ist Platz 1 bis 3 für «Webagentur Zürich». Jeder Suchbegriff hat genau
eine Seite: Vor jeder neuen Seite, jedem neuen Artikel und jedem geänderten
Title die Keyword-Karte in `docs/seo.md` (Teil 1) prüfen und nachführen.
«Webagentur Zürich» gehört `/webagentur-zuerich`; die Startseite und alle
anderen Seiten zielen nicht auf diesen Begriff. Umgezogene Seiten bekommen eine 308-Weiterleitung in
`next.config.mjs`, direkt aufs Ziel. Nach jedem Deploy mit neuen oder
geänderten Seiten `npm run indexnow` ausführen (meldet die Sitemap an Bing
und Co.). Nach einer Textänderung an festen Seiten `STAND` in
`app/sitemap.ts` nachführen.

### Google-Bewertungen

Anzahl und Schnitt stehen in `bewertungen` in `lib/site.ts` und erscheinen
über `<GoogleBewertungen>` auf Startseite, Landing-, Leistungs- und
Kontaktseite. Bei neuen Bewertungen dort nachführen. Nie als
`aggregateRating` ins Schema: Google wertet selbst ausgezeichnete
Bewertungen des eigenen Unternehmens nicht.

## Schriften

Inter Tight (Überschriften), Inter (Text) und JetBrains Mono (Labels) liegen
lokal in `app/fonts/` und werden mit `next/font/local` eingebunden. Nicht
auf `next/font/google` zurückstellen: Next.js 14 fragt Google Fonts mit einer
alten Browserkennung an, bekommt Links ohne Dateiendung zurück, und der Build
bricht ab. Die Vorschaubilder lesen `app/fonts/InterTight-Bold.ttf` (Satori
braucht TTF).
