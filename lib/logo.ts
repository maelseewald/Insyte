/**
 * Das Logo «insyte.» als Vektordaten, übernommen aus der Logodatei
 * (08-Logos/insyte.svg vom 22.12.2026). Eine Quelle für Navigation, Footer
 * und Vorschaubilder, damit die Form überall exakt gleich ist. Die Pfade
 * nicht von Hand ändern: bei einem neuen Logo aus der SVG-Datei ersetzen.
 */

/** Ausschnitt mit Signet und Schrift, Seitenverhältnis knapp 4:1. */
export const LOGO_VIEWBOX = '94 132 1984 500'
export const LOGO_VERHAELTNIS = 1984 / 500
/** Mitte des Rings: um diesen Punkt dreht sich das Signet. */
export const SIGNET_MITTE = { x: 344, y: 382 }

/** Ring des Signets und i-Punkt, in Petrol. */
export const LOGO_AKZENT = [
  'M422.408746 144.614094A250 250 0 1 0 564.163945 263.560829A93.94 93.94 0 0 1 509.63432 306.572736A182 182 0 1 1 389.519257 205.784231A93.94 93.94 0 0 1 422.408746 144.614094Z',
]
export const I_PUNKT = 'M691 225a47.5 47.5 0 1 0 95 0a47.5 47.5 0 1 0 -95 0Z'
/** Punkt im Signet, in Schwarz. */
export const SIGNET_PUNKT = 'M417.902124 216.5344a64.94 64.94 0 1 0 129.88 0a64.94 64.94 0 1 0 -129.88 0Z'
/** Buchstaben und Schlusspunkt, in Schwarz. */
export const SCHRIFT = [
  'M691.5 289H779V523.5H691.5Z',
  'M804 270H884V299C902 276 929 263 960 263C1014 263 1048 300 1048 356V523.5H967V374C967 350 952 336 927 336C902 336 884 352 884 380V523.5H804Z',
  'M1280 333L1217 353C1211 334 1196 323 1174 323C1158 323 1149 329 1149 339C1149 350 1159 355 1176 360L1212 369C1261 382 1289 411 1289 453C1289 500 1241 533.5 1174 533.5C1114 533.5 1071 507 1063 456L1129 435C1136 458 1153 471 1176 471C1196 471 1210 465 1210 453C1210 441 1198 436 1177 431L1146 422C1098 409 1071 383 1071 342C1071 295 1113 263 1174 263C1229 263 1268 290 1280 333Z',
  'M1272.5 270H1354.5L1402.5 405L1453 270H1535L1398 618H1312L1358 506Z',
  'M1564.5 198H1646V270H1706V336H1646V433C1646 452 1657 462 1677 462C1687 462 1698 460 1707 457V520C1694 528 1670 533 1644 533C1595 533 1564.5 503 1564.5 453V336H1538V270H1564.5Z',
  'M1974 420H1790C1796 448 1814 464 1841 464C1864 464 1881 453 1895 433L1965 461C1942 505 1898 533.5 1839 533.5C1762 533.5 1711 478 1711 399C1711 321 1766 263 1842 263C1921 263 1975 322 1975 403ZM1795 365H1886C1881 342 1864 329 1841 329C1819 329 1801 341 1795 365Z',
  'M1978 483a50 50 0 1 0 100 0a50 50 0 1 0 -100 0Z',
]

/**
 * Das ganze Logo als SVG-Text, für Orte ohne React-DOM (Vorschaubilder über
 * Satori). Farben als Werte übergeben, weil dort keine Tailwind-Klassen gelten.
 */
export function logoSvg({ akzent, schrift }: { akzent: string; schrift: string }): string {
  const pfad = (d: string, farbe: string) => `<path fill="${farbe}" fill-rule="evenodd" d="${d}"/>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LOGO_VIEWBOX}">${[
    ...LOGO_AKZENT.map((d) => pfad(d, akzent)),
    pfad(SIGNET_PUNKT, schrift),
    pfad(I_PUNKT, akzent),
    ...SCHRIFT.map((d) => pfad(d, schrift)),
  ].join('')}</svg>`
}
