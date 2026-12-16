// Wörtliche Übertragung von crm/lib/leads/domain.ts: Website und CRM müssen eine
// eingegebene Domain gleich normalisieren, sonst findet das CRM den Lead nicht wieder.
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i
const HOST_LABEL = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/

function toUrl(input: string): URL | null {
  const withScheme = HAS_SCHEME.test(input) ? input : `http://${input}`
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(withScheme)) return null
  try {
    return new URL(withScheme)
  } catch {
    return null
  }
}

function isPlausibleHost(host: string): boolean {
  const labels = host.split('.')
  const topLevel = labels[labels.length - 1]
  return labels.length >= 2 && labels.every((l) => HOST_LABEL.test(l)) && /[a-z]/.test(topLevel)
}

// Entfernt «www.»: misst() fragt die nackte Domain an und folgt der Weiterleitung, falls die Seite www will.
export function normalisiereDomain(input: string): string | null {
  const trimmed = input.trim()
  if (!trimmed || trimmed.includes('@')) return null
  const url = toUrl(trimmed)
  if (!url) return null
  const host = url.hostname.replace(/\.$/, '').replace(/^www\./, '')
  return isPlausibleHost(host) ? host : null
}
