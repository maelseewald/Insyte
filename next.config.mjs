/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Die Seite hiess früher /webdesign-schweiz. Die permanente Weiterleitung (308) gibt Google und
  // bestehenden Links die neue Adresse, statt ins Leere zu laufen.
  async redirects() {
    return [
      {
        source: '/webdesign-schweiz',
        destination: '/webdesign-zuerich',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
