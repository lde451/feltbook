import { useId } from 'react'

// "Felt Book" logo: each letter cut from red or green felt, tilted a little as
// if laid by hand, with a running stitch inside its edge, and stuck on a
// roughly squared-off scrap of white felt, collage style. Same build as the felt letter stickers
// (Coiny, fattened by a round stroke of its own colour, outline masked to the
// real edges for the stitch).
// [letter, centre x, colour, tilt in degrees, vertical nudge, white piece]
// The white piece is a scrap of felt under the letter, relative to its
// baseline centre: the letter's box plus a margin, each corner pushed out by a
// different amount, 0–2 kinks per edge where the scissors changed direction,
// sometimes one corner snipped off, and the whole scrap turned up to 12° on
// its own, like a letter cut out of a magazine.
// Centres follow Coiny's advance widths with a 16-unit gap, so the scraps
// only overlap a little.
const RED = '#c8403f'
const GREEN = '#2f6b4f'
const LETTERS = [
  ['F', 25.8, RED, -12, 0, '-28.3,-72.1 16.0,-65.1 40.9,-65.7 37.3,-41.9 33.9,-11.5 32.5,6.1 0.1,15.1 -40.0,11.0 -37.6,-41.2 -33.8,-51.6'],
  ['e', 91.4, GREEN, 4, -2, '-37.8,-48.4 -12.0,-45.3 -0.7,-52.6 37.4,-47.2 36.0,-30.8 36.7,10.0 -31.6,15.4'],
  ['l', 143.7, RED, -3, 1, '-23.8,-65.1 -13.1,-64.2 -6.7,-70.7 15.7,-69.9 20.0,-48.4 19.6,-45.4 23.3,16.4 0.5,17.2 -19.4,13.0 -24.6,-32.5'],
  ['t', 192.2, GREEN, 10, -1, '-28.1,-73.3 11.6,-63.0 32.9,-47.6 36.2,-25.0 29.0,14.3 -34.9,5.9 -31.9,-33.3'],
  ['B', 277.6, RED, -2, 0, '-40.1,-67.6 41.1,-64.0 36.4,-21.2 35.9,10.9 -8.8,11.8 -35.9,10.3 -40.1,-14.4'],
  ['o', 348.1, GREEN, -8, 1, '-45.3,-49.7 -15.0,-50.8 -6.8,-55.6 29.5,-53.6 39.4,11.1 -1.9,15.4 -10.2,22.0 -20.8,22.5 -35.4,0.5 -42.3,-25.7'],
  ['o', 414.6, RED, 5, -2, '-32.0,-51.2 1.6,-52.4 32.6,-53.6 34.6,-17.9 41.4,-10.0 38.5,9.8 -4.0,12.9 -31.9,11.7'],
  ['k', 479.2, GREEN, 13, 1, '-35.9,-53.2 -25.3,-65.3 -6.2,-67.7 39.9,-64.6 36.8,-15.8 36.2,13.8 7.3,19.6 -35.4,15.6 -38.7,-37.1'],
]
const FONT = { fontFamily: "'Coiny', 'Jua', sans-serif", fontWeight: 400, fontSize: 80, textAnchor: 'middle' }
const BASELINE = 70
// Filters and masks cover the whole logo, so fattened edges and shadows are never cut.
const AREA = { x: -40, y: -30, width: 600, height: 150 }

export default function FeltLogo({ className }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const glyph = ([ch, x, , tilt, dy], props) => (
    <text {...FONT} x={x} y={BASELINE + dy} transform={`rotate(${tilt} ${x} ${45 + dy})`} {...props}>
      {ch}
    </text>
  )
  return (
    <svg className={className} viewBox="-26 -10 556 112" role="img" aria-label="Felt Book 펠트북">
      <defs>
        <filter id={`felt${uid}`} filterUnits="userSpaceOnUse" {...AREA}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.28 0" result="speckle" />
          <feComposite in="speckle" in2="SourceGraphic" operator="in" result="fibres" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="fibres" />
          </feMerge>
        </filter>
        <filter id={`lift${uid}`} filterUnits="userSpaceOnUse" {...AREA}>
          <feDropShadow dx="0" dy="2" stdDeviation="1.2" floodColor="#5a4030" floodOpacity="0.35" />
        </filter>
        <filter id={`shrink${uid}`} filterUnits="userSpaceOnUse" {...AREA}>
          <feMorphology operator="erode" radius="1.4" />
        </filter>
        <mask id={`edge${uid}`} maskUnits="userSpaceOnUse" {...AREA}>
          <rect {...AREA} fill="#fff" />
          {LETTERS.map((l, i) => (
            <g key={i}>{glyph(l, { fill: '#000', filter: `url(#shrink${uid})` })}</g>
          ))}
        </mask>
      </defs>
      {/* Scraps first, so a scrap never covers the letter next to it. Each has
          its own shadow, so overlapping scraps still read as separate pieces. */}
      {LETTERS.map(([, x, , tilt, dy, piece], i) => (
        <g key={i} filter={`url(#lift${uid})`}>
          {/* Filters sit on untransformed groups so their area stays in logo units. */}
          <g filter={`url(#felt${uid})`}>
            <polygon
              points={piece}
              fill="#fff"
              transform={`rotate(${tilt} ${x} ${45 + dy}) translate(${x} ${BASELINE + dy})`}
            />
          </g>
        </g>
      ))}
      {LETTERS.map((l, i) => (
        <g key={i} filter={`url(#lift${uid})`}>
          {glyph(l, { fill: l[2], stroke: l[2], strokeWidth: 9, strokeLinejoin: 'round', filter: `url(#felt${uid})` })}
          {glyph(l, {
            fill: 'none',
            stroke: '#fff',
            strokeOpacity: 0.85,
            strokeWidth: 1.5,
            strokeDasharray: '3.5 2.6',
            strokeLinecap: 'round',
            mask: `url(#edge${uid})`,
          })}
        </g>
      ))}
    </svg>
  )
}
