# Insyte – SEO

Stand: 16.12.2026. Ziel: Platz 1 bis 3 bei Google für «Webagentur Zürich».

Teil 1 ordnet jedem Suchbegriff genau eine Seite zu. Teil 2 hält fest, was
technisch umgesetzt ist und warum. Teil 3 sind die Regeln für neue Inhalte.
Teil 4 ist, was nur du tun kannst, und der grössere Hebel für das Ranking.

---

## Teil 1: Keyword-Karte

Jeder Suchbegriff hat **genau eine** Seite. Zielen zwei Seiten auf denselben
Begriff, sucht sich Google eine aus, und beide ranken schlechter als eine
allein (Kannibalisierung).

| Suchbegriff | Seite | Signal |
|---|---|---|
| Webagentur Zürich | `/webagentur-zuerich` | Title, h1 «Die Webagentur für KMU im Kanton Zürich», Footer-Link «Webagentur Zürich» von jeder Seite, Website-Link im Google-Business-Profil |
| Marke, allgemein (Insyte, Websites und Software für KMU) | `/` (Startseite) | Title «Websites und Software für KMU aus Zürich», bewusst ohne «Webagentur Zürich» |
| Webdesign Zürich | `/leistungen/webdesign-zuerich` | Title, Service-Schema mit Preis |
| Webentwicklung Zürich, Webanwendung, Web-App | `/leistungen/webentwicklung` | Title, FAQ «Web-App oder App aus dem App Store» und Abgrenzung zur Software-Seite (22.12.2026) |
| Individuelle Software | `/leistungen/individuelle-software` | |
| SEO Zürich | `/leistungen/seo-zuerich` | |
| SEO Check, Website prüfen kostenlos | `/seo-check` | Title «SEO-Check: Website kostenlos prüfen», Link im Footer und im ersten Schritt der SEO-Leistung |
| Website-Wartung Zürich | `/leistungen/wartung-support` | |
| Webagentur Schweiz | `/webagentur-schweiz` | ortsunabhängig arbeiten |
| Website Schweiz (Sprache, Recht, Hosting) | `/website-schweiz` | |
| Speisekarte online, Speisekarte PDF | `/blog/speisekarte-pdf-google` | BlogPosting-Schema |
| Website selber machen oder machen lassen, Baukasten | `/blog/baukasten-oder-eigene-website` | |
| Firma bei Google eintragen, Google-Unternehmensprofil erstellen | `/blog/google-unternehmensprofil` | |
| Website Kosten Schweiz, Was kostet eine Website | `/blog/website-kosten-schweiz` | Title «Was kostet eine Website in der Schweiz?», Preise aus `lib/leistungen.ts` |
| Website erneuern, Website erneuern lassen | `/blog/website-erneuern` | Title «Website erneuern: …» |
| Website für Vereine, Vereinshomepage erstellen | `/blog/vereinswebsite` | verlinkt das Projekt US Avellino |

**Umzüge am 03.12.2026** (308-Weiterleitungen in `next.config.mjs`):

| Alt | Neu | Warum |
|---|---|---|
| `/webdesign-zuerich` | `/website-schweiz` | konkurrierte mit `/leistungen/webdesign-zuerich`. Der Inhalt (Sprache, Recht, Hosting) passt zu «Website Schweiz» |
| `/webdesign-schweiz` | `/website-schweiz` | ältere Adresse derselben Seite, direkt aufs Ziel statt über eine Kette |

Warum eine eigene Seite für «Webagentur Zürich» und nicht die Startseite:
Der lange, ortsbezogene Text (Nähe, Treffen vor Ort, Preise, Branchen im
Kanton) passt nicht auf die Startseite. Damit die beiden nicht
gegeneinander ranken, zielt die Startseite bewusst auf einen anderen
Title. Die Startseite hat mehr Gewicht bei Google; das gleichen der
Footer-Link mit genau diesem Text von jeder Seite und der Website-Link im
Business-Profil aus.

---

## Teil 2: Technik (umgesetzt)

- **Eine Domain:** `insyte.ch` ohne www, einmal in `lib/site.ts`. `www`
  leitet mit 308 weiter. Wer `SITE_URL` ändert, muss die Primärdomain in
  Vercel mit ändern.
- **Canonical auf jeder Seite**, auch auf Impressum und Datenschutz
  (`noindex, follow`). Ohne eigenen Canonical erbt eine Seite den der
  Startseite.
- **robots.txt und sitemap.xml** aus `app/robots.ts` und `app/sitemap.ts`.
  Die Sitemap liest Leistungen, Landingpages, Projekte und Blog aus `lib/`,
  ein neuer Eintrag dort erscheint automatisch.
- **Titles:** Suchbegriff zuerst, unter rund 60 Zeichen. Blogartikel mit
  langem Titel haben dafür `metaTitel` in `lib/blog.ts`.
- **Eine h1 pro Seite.**
- **Strukturierte Daten** (Helfer in `lib/schema.ts`, Ausgabe mit `<JsonLd>`):

  | Schema | Wo |
  |---|---|
  | `ProfessionalService` mit Adresse, Koordinaten, Einzugsgebiet (Zürich, Kanton, Schweiz), Logo, Leistungskatalog mit Preisen | jede Seite (`firmenSchema`) |
  | `BreadcrumbList` | Unterseiten (`brotkrumenSchema`) |
  | `Service` mit Ab-Preis, `FAQPage` | Leistungsseiten |
  | `FAQPage` | `/faq` |
  | `BlogPosting` mit Bild, Autor, Herausgeber | Blogartikel |
  | `CreativeWork` | Projekte |
  | `Person` | `/team` |

  Firma und Person sind über `@id` verknüpft (`ORGANISATION_ID`, `PERSON_ID`).
- **Vorschaubilder** für jede Seite (`opengraph-image.tsx`), mit dem Foto der
  Seite und Inter Tight aus `app/fonts`.
- **NAP** (Name, Adresse, Telefon) im Footer jeder Seite, identisch mit
  Schema und Impressum. Muss auch im Google-Business-Profil exakt so stehen.
- **`lang="de-CH"`**, `og:locale` `de_CH`.
- **`llms.txt` und `llms-full.txt`** für KI-Suchen.
- **IndexNow:** Schlüsseldatei `public/e00eb97bfbcf72348416a7fda852df01.txt`,
  Meldung mit `npm run indexnow` (`scripts/indexnow.mjs`). Meldet alle
  URLs der Live-Sitemap an Bing, Yandex und Co. Bing speist ChatGPT und
  Copilot. Google nimmt nicht teil.
- **Sicherheits-Header** in `next.config.mjs` (nosniff, Referrer-Policy,
  X-Frame-Options, Permissions-Policy). Bewusst ohne strenge CSP.

---

## Teil 3: Regeln für Inhalte

- Neue Seite nur mit eigenem Suchbegriff, der in Teil 1 noch nicht
  vergeben ist. Zuerst die Keyword-Karte ergänzen.
- **Blogtitel so, wie der Leser sein Problem eintippt**, nicht so, wie wir
  das Thema nennen würden. Vor dem Titel die Google-Vorschläge prüfen
  (Suchfeld oder `suggestqueries.google.com`, `hl=de`, `gl=ch`) und den
  häufigsten passenden Wortlaut an den Anfang von Titel und `metaTitel`
  setzen. Beispiel: «Firma bei Google eintragen» statt «Das
  Google-Unternehmensprofil: die unterschätzte Visitenkarte».
- Keine Seiten, die sich nur durch den Ortsnamen unterscheiden (Doorway
  Pages): Google filtert sie.
- FAQ-Fragen nur einmal auf der ganzen Website. `/faq` hat die
  übergreifenden, die Leistungsseiten die eigenen. Dieselbe Frage auf zwei
  Seiten auszuzeichnen ist Duplikat.
- Ausgezeichnete Inhalte (FAQ, Preise) müssen sichtbar auf der Seite stehen.
- Jeder Blogartikel verlinkt auf mindestens eine passende Leistungsseite.
- Interne Links mit beschreibendem Text, nie «hier» oder «mehr».

### Formulierungen, die nicht bleiben durften

Zwei Regeln aus der Durchsicht, die für alle künftigen Texte gelten:

**Keine Gedankenstriche.** Der `–` ist ein Erkennungsmerkmal maschinell
geschriebener Texte. Sätze stattdessen mit Punkt, Komma, Doppelpunkt oder
Klammern gliedern. Betrifft auch Meta-Titles im Muster «Thema – Untertitel |
Insyte»; dort steht jetzt ein Doppelpunkt. Code-Kommentare sind ausgenommen.

**Keine Aussagen über Handarbeit.** «Von Hand gebaut» stand in der
Webdesign-Beschreibung und ist schlicht nicht wahr, weil die Umsetzung
AI-gestützt läuft. Ersetzt durch «auf deinen Betrieb zugeschnitten»: Das sagt
etwas über das Ergebnis statt über die Herstellung und stimmt unabhängig vom
Werkzeug.

Geprüft und unverändert geblieben sind «kein Baukasten», «kein Template»,
«individuelles Design» und «schnelle Ladezeiten». Die bleiben zutreffend.

### ⚠️ Zusagen, die jetzt öffentlich sind

Damit die Seiten nicht nach Broschüre klingen, stehen konkrete Versprechen
darin. Manche kannten deine Seite schon, andere sind neu. **Jedes davon ist
eine Zusage an Kunden – streich, was du nicht halten willst:**

| Zusage | Wo | Vorher schon da? |
|--------|-----|------------------|
| Antwort innerhalb von 24 Stunden | alle Seiten | ja |
| Fester Ansprechpartner, kein Ticketsystem | Wartung | ja |
| Erstgespräch kostenlos, eine Stunde, unverbindlich | Webdesign | **neu** |
| Website in 2 bis 4 Wochen live | Webdesign, FAQ | an Ziffer 4 des Werkvertrags angeglichen |
| Wartung monatlich kündbar, keine Mindestlaufzeit | Wartung | **neu** |
| Kleine Inhaltsänderungen ohne Zusatzrechnung | Wartung | **neu** |
| Änderungen am selben oder nächsten Arbeitstag | Wartung | **neu** |
| Nutzungsrecht am projektspezifischen Code, Unterbau ausgenommen | Entwicklung, Software | nach Ziffer 7 des Werkvertrags gefasst |
| Festpreis statt offener Stundenrechnung | Entwicklung, Software | **neu** |
| Daten auf Servern in CH oder EU, auf Wunsch | Entwicklung | **neu** |
| Weiterleitungen von der alten Website | Webdesign | **neu** |

Stand 31.08.2026: Jede Zeile wurde gegen den Text in `lib/` geprüft. Zwei
Zusagen gingen weiter als der Werkvertrag und wurden auf ihn zurückgeführt
(Dauer und Rechte am Code), eine stand nur in dieser Tabelle und in keinem
Text (Feedbackrunde nach dem Livegang) und ist hier entfernt.

Die Wartungsseite nennt Reaktionszeiten («im Regelfall am selben oder nächsten
Arbeitstag»). Das steht nicht im Widerspruch zum Werkvertrag: Ziffer 6 nimmt
Wartung ausdrücklich aus und verweist auf ein eigenes Modell, und der
Ablaufschritt «Vertrag» auf der Seite sagt, dass Umfang, Preis und
Reaktionszeit dort schriftlich festgehalten werden.

---

## Teil 4: Was nur du tun kannst

Für Platz 1 bis 3 bei «Webagentur Zürich» ist das hier wichtiger als der
Code. Die Reihenfolge ist die Priorität.

### 1. Google-Business-Profil *(30 Min, grösster Hebel)*

Bei lokalen Suchen zeigt Google zuerst die Karte mit drei Betrieben. Dort
hinein kommt man nur mit Profil.

- Auf `business.google.com` anlegen und verifizieren.
- Name, Adresse und Telefon **exakt** wie in `lib/site.ts` und im Footer.
- Hauptkategorie: **Webdesigner**. Weitere Kategorien: Webentwickler,
  Software-Entwickler, Internet-Marketing-Service.
- Segantinistrasse 200 ist eine Privatadresse: Adresse verbergen und als
  Einzugsgebiet Zürich und Kanton Zürich angeben.
- Fotos (Arbeitsplatz, du an der Tafel), Leistungen mit Preisen, eine kurze
  Beschreibung mit «Webagentur in Zürich».
- Als Website im Profil `https://insyte.ch/webagentur-zuerich` eintragen,
  die Seite für genau diesen Begriff.

### 2. Bewertungen *(laufend)*

Nach Profil und Kategorie der stärkste Faktor für die Karte. Ziel: 10
Google-Bewertungen, danach regelmässig neue. US Avellino als erste fragen.
Auf jede Bewertung antworten. Nicht vorher fragen, ob jemand zufrieden war,
und nur dann um eine Bewertung bitten: das verbietet Google.

### 3. Search Console *(10 Min, jetzt)*

- Sitemap neu einreichen.
- Für `/webagentur-zuerich`, die Startseite und `/website-schweiz`
  «Indexierung beantragen».
- Unter «Seiten» prüfen, dass `/webdesign-zuerich` als «Seite mit
  Weiterleitung» erscheint.

### 4. Verzeichnisse und Backlinks *(laufend)*

- **Bing Places** (speist ChatGPT und Copilot) und **Apple Business Connect**.
- **local.ch** und **search.ch**: die wichtigsten Schweizer Verzeichnisse.
- **«Umsetzung: Insyte»** im Footer von usavellinozurigo.com mit Link auf
  `insyte.ch`. Bei jedem neuen Kunden dasselbe.
- LinkedIn-Unternehmensseite und GitHub-Profil mit Link auf die Website.
- Lokale Verbände (Gewerbeverein Höngg, KMU-Verband Zürich) und
  «Beste Webagenturen Zürich»-Listen: Solche Listen sind die
  meistgenutzte Quelle von KI-Suchen für Empfehlungen.

### 5. Monatlich in die Search Console *(15 Min)*

Für welche Begriffe erscheinst du? Wo stehst du auf Position 8 bis 20: dort
lohnt Nachbessern am meisten. Welche Seiten sind nicht indexiert?

---

## Nach dem Deploy prüfen

```bash
npm run indexnow   # neue und geänderte Seiten an Bing und Co. melden
```

```bash
curl -sI https://insyte.ch/webdesign-zuerich | grep -i "location\|HTTP"
curl -s https://insyte.ch/sitemap.xml | grep -c "<loc>"
curl -s https://insyte.ch/ | grep -o 'rel="canonical" href="[^"]*"'
```

Dazu im Browser:

- **Rich Results Test** (search.google.com/test/rich-results) für Startseite,
  eine Leistungsseite und einen Blogartikel
- **PageSpeed Insights** für Startseite und eine Leistungsseite
