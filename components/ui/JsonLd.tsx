/** Gibt strukturierte Daten (lib/schema.ts) als `<script type="application/ld+json">` aus. */
export default function JsonLd({ daten }: { daten: object[] }) {
  return (
    <>
      {daten.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
    </>
  )
}
