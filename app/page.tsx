import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Hero from '@/components/startseite/Hero'
import Warum from '@/components/startseite/Warum'
import Leistungen from '@/components/startseite/Leistungen'
import Persoenlich from '@/components/startseite/Persoenlich'
import Projekte from '@/components/startseite/Projekte'
import Ablauf from '@/components/bausteine/Ablauf'
import Abschluss from '@/components/bausteine/Abschluss'

// Hell mit gezielten Kontrasten: Hero, Zitat und Leistungen hell, dann die
// dunkle Fläche „Hinter Insyte", wieder hell für Projekte und Ablauf, zum
// Schluss das dunkle Bildbanner.
export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Warum />
        <Leistungen />
        <Persoenlich />
        <Projekte />
        <Ablauf />
        <Abschluss />
      </main>
      <Footer />
    </>
  )
}
