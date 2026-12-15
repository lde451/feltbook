import { useId } from 'react'

// "Felt Book" logo: each letter cut from red or green felt, tilted a little as
// if laid by hand, with a running stitch inside its edge, and stuck on a
// roughly squared-off scrap of white felt, collage style. Same build as the felt letter stickers
// (Coiny, fattened by a round stroke of its own colour, outline masked to the
// real edges for the stitch).
// [letter, centre x, colour, tilt in degrees, vertical nudge, white piece]
// The white piece is a scrap of paper-like felt under the letter, relative to
// its baseline centre: the letter's box plus a margin, each corner pushed out
// by a different amount, sometimes one corner snipped off, and turned a few
// degrees on its own, like a letter cut out of a magazine.
// Centres follow Coiny's advance widths with a 16-unit gap, so the white
// pieces stay apart.
const RED = '#c8403f'
const GREEN = '#2f6b4f'
const LETTERS = [
  ['F', 25.8, RED, -6, 0, '-40.2,-65.8 31.7,-72.9 42.6,7.2 -29.2,18.6'],
  ['e', 91.4, GREEN, 4, -2, '-34.4,-29.6 -23.9,-49.6 30.2,-54.4 41.1,10.3 -29.4,18.9'],
  ['l', 143.7, RED, -3, 1, '-18.5,-74.6 29.0,-67.2 19.6,-2.4 5.7,15.0 -28.4,9.4'],
  ['t', 192.2, GREEN, 5, -1, '-30.2,-41.1 -22.0,-62.8 25.1,-64.1 31.9,7.4 -24.7,13.5'],
  ['B', 277.6, RED, 0, 0, '-42.5,-69.4 36.3,-71.1 44.2,13.5 -13.3,15.5 -36.1,-0.3'],
  ['o', 348.1, GREEN, -5, 1, '-36.1,-48.5 28.9,-55.1 37.8,7.0 -31.8,15.1'],
  ['o', 414.6, RED, 3, -2, '-32.9,-52.7 39.7,-52.2 33.3,17.6 -35.8,12.1'],
  ['k', 479.2, GREEN, -4, 1, '-37.3,-61.8 28.4,-70.0 35.1,8.6 -26.7,12.6'],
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
      {/* Scraps first, so a scrap never covers the letter next to it. */}
      <g filter={`url(#lift${uid})`}>
        <g filter={`url(#felt${uid})`}>
          {LETTERS.map(([, x, , tilt, dy, piece], i) => (
            <polygon
              key={i}
              points={piece}
              fill="#fff"
              transform={`rotate(${tilt} ${x} ${45 + dy}) translate(${x} ${BASELINE + dy})`}
            />
          ))}
        </g>
      </g>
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
