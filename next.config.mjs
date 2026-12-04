/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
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
