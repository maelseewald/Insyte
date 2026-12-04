/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Sicherheits-Header für alle Seiten. Kein Ranking-Faktor, aber ein
  // Vertrauenssignal und Schutz gegen Einbetten in fremde Seiten. Bewusst
  // ohne strenge Content-Security-Policy: Next.js setzt eingebettete
  // Skripte, eine CSP bräuchte dafür Nonces und bricht sonst die Seite.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
  // Permanente Weiterleitungen (308) für umgezogene Seiten: Google und
  // bestehende Links bekommen die neue Adresse, statt ins Leere zu laufen.
  // Direkt aufs Ziel, nie über eine Kette.
  async redirects() {
    return [
      // «Webdesign Zürich» bedient /leistungen/webdesign-zuerich. Die
      // Landingpage über Schweizer Besonderheiten heisst jetzt so, wie sie
      // ist; früher hiess sie /webdesign-schweiz, dann /webdesign-zuerich.
      { source: '/webdesign-zuerich', destination: '/website-schweiz', permanent: true },
      { source: '/webdesign-schweiz', destination: '/website-schweiz', permanent: true },
    ]
  },
}

export default nextConfig
