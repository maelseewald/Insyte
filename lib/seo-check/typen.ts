// Gemeinsame Typen: das CRM hat eine identische Kopie, Namen und Literale nicht ändern.
export type BefundId =
  | 'https' | 'title' | 'description' | 'h1' | 'viewport' | 'lang'
  | 'canonical' | 'indexierbar' | 'robots' | 'sitemap' | 'schema'
  | 'opengraph' | 'altTexte' | 'pagespeed'
export type BefundStatus = 'ok' | 'warnung' | 'fehler' | 'unbekannt'
export type Befund = { id: BefundId; status: BefundStatus; label: string; wert: string | number | null; gewicht: number }
export type SeoFacts = { geprueftAm: string; url: string; befunde: Befund[]; pagespeed: { score: number; lcpMs: number; cls: number } | null }
