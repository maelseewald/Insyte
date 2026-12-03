'use client'

import { motion, useReducedMotion } from 'framer-motion'

/**
 * Blendet seinen Inhalt ein, sobald er ins Bild scrollt. Einmalig, damit
 * beim Zurückscrollen nichts erneut aufflackert. Bei reduzierter Bewegung
 * steht der Inhalt sofort da.
 */
export default function Einblenden({
  children,
  verzoegerung = 0,
  className,
}: {
  children: React.ReactNode
  verzoegerung?: number
  className?: string
}) {
  const ruhig = useReducedMotion()
  if (ruhig) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: verzoegerung }}
    >
      {children}
    </motion.div>
  )
}
