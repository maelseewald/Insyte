import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Die Grüntöne kommen aus dem Insyte-CRM (crm/app/globals.css),
        // damit Website und CRM denselben Akzent tragen. Die neutralen
        // Töne (sand, erde, leinen) bleiben die der Website.
        // Überschriften: CRM-Ink, fast schwarz, damit nur Akzente farbig sind.
        wald:   '#121816',
        // Farben des Logos (22.12.2026), nur für das Logo selbst.
        petrol: '#0F6251',
        schwarz: '#000000',
        // Fast schwarz mit einem Hauch Teal — nur der Homepage-Hero.
        nacht:  '#0C1411',
        // CRM primary-2 (#2F8F7A) leicht abgedunkelt: weisser Text darauf
        // kommt so auf 5,3:1 statt 3,9:1 und bleibt lesbar.
        gruen:  '#26776A',
        // Hover-Stufe für Flächen in Grün: das CRM-Primary, 9,4:1 zu Weiss.
        'gruen-dunkel': '#0E4F4C',
        // CRM mint
        salbei: '#DDF2EA',
        sand:   '#F6F3EE',
        erde:   '#4A4438',
        leinen: '#DDD8CF',
        white:  '#FFFFFF',
      },
      fontFamily: {
        // Display: Inter Tight (400, 500, 700)
        display: ['var(--font-display)', 'sans-serif'],
        inter:   ['var(--font-inter)', 'sans-serif'],
        sans:    ['var(--font-inter)', 'sans-serif'],
        // Labels/Eyebrows
        mono:    ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      // Eine Skala für die ganze Seite. Zeilenhöhe und Laufweite stecken im
      // Token, damit sie nicht an jeder Fundstelle einzeln gesetzt werden —
      // genau daraus waren vorher neun leicht verschiedene clamp()-Varianten
      // für vier Überschriftenebenen entstanden.
      // Volle Breite: der Inhalt läuft bis 24px vor den Bildschirmrand,
      // auf derselben Kante wie die Navbar. Fliesstext begrenzt seine
      // Zeilenlänge selbst (max-w-xl usw.).
      maxWidth: {
        seite: 'none',
      },
      fontSize: {
        xs:   ['0.75rem',  { lineHeight: '1.5' }],
        sm:   ['0.875rem', { lineHeight: '1.6' }],
        base: ['1rem',     { lineHeight: '1.65' }],
        lg:   ['1.125rem', { lineHeight: '1.65' }],

        h4: ['1.25rem', { lineHeight: '1.35', letterSpacing: '-0.015em' }],
        h3: ['clamp(22px, 2.4vw, 30px)', { lineHeight: '1.25', letterSpacing: '-0.02em' }],
        h2: ['clamp(28px, 3.6vw, 44px)', { lineHeight: '1.1',  letterSpacing: '-0.025em' }],
        h1: ['clamp(34px, 5vw, 60px)',   { lineHeight: '1.05', letterSpacing: '-0.03em' }],

        // Nur für den Homepage-Hero: eine Stufe grösser als das reguläre h1,
        // das sitehweit auf zehn anderen Seiten steht und dort nicht wachsen soll.
        'h1-hero': ['clamp(44px, 8vw, 190px)', { lineHeight: '0.98', letterSpacing: '-0.04em' }],

        // Titel im dunklen Fotokopf der Unterseiten: eine Stufe unter dem
        // Homepage-Hero, weil die Titel dort oft länger sind.
        'h1-seite': ['clamp(40px, 6vw, 112px)', { lineHeight: '1', letterSpacing: '-0.035em' }],

        // Titel der Textvorlage (components/bausteine/TextAbschnitt.tsx). Auf dem Laptop wie
        // h1 bzw. h2, auf grossen Bildschirmen wachsen sie weiter mit,
        // statt bei 60px bzw. 44px stehen zu bleiben.
        'h1-text': ['clamp(34px, 2.2vw + 26px, 84px)', { lineHeight: '1.05', letterSpacing: '-0.03em' }],
        'h2-text': ['clamp(28px, 1.4vw + 22px, 56px)', { lineHeight: '1.1', letterSpacing: '-0.025em' }],

        // Sonderfall: die grosse Jahreszahl im Zeitstrahl.
        stat: ['clamp(44px, 7vw, 76px)', { lineHeight: '1', letterSpacing: '-0.03em' }],
      },
    },
  },
  plugins: [],
}

export default config
