import { useId } from 'react'

// "Felt Book" logo: each letter cut from red or green felt, tilted a little as
// if laid by hand, with a running stitch inside its edge, and stuck on a
// piece of white felt cut with a few straight snips. Same build as the felt letter stickers
// (Coiny, fattened by a round stroke of its own colour, outline masked to the
// real edges for the stitch).
// [letter, centre x, colour, tilt in degrees, vertical nudge, white piece]
// The white piece is a polygon around the letter, relative to its baseline
// centre: the letter fattened by 13 units and cut down to a few straight
// scissor cuts (outline traced from Coiny and simplified to 8–10 corners).
// Centres follow Coiny's advance widths with a 16-unit gap, so the white
// pieces stay apart.
const RED = '#c8403f'
const GREEN = '#2f6b4f'
const LETTERS = [
  ['F', 25.8, RED, -6, 0, '25.5,-65.9 -15.1,-67.7 -30.7,-58.0 -33.8,-7.5 -24.1,9.6 -2.1,11.0 6.9,3.1 10.5,-8.5 29.8,-17.1 36.6,-49.7'],
  ['e', 91.4, GREEN, 4, -2, '-7.1,-50.9 -29.4,-35.3 -32.3,-8.7 -15.5,9.9 13.2,11.7 32.4,-5.1 31.8,-34.2 18.4,-48.8'],
  ['l', 143.7, RED, -3, 1, '-2.3,-67.8 -13.8,-63.4 -20.6,-53.4 -21.7,-8.5 -15.2,7.4 2.2,12.9 14.1,8.1 20.4,-1.7 21.7,-48.6 14.7,-63.3'],
  ['t', 192.2, GREEN, 5, -1, '-0.8,-64.6 -21.4,-54.8 -30.8,-29.3 -19.0,4.5 3.7,12.9 21.6,4.5 29.1,-16.7 25.3,-41.1 12.3,-60.6'],
  ['B', 277.6, RED, 0, 0, '-26.5,-64.4 -36.5,-47.5 -32.2,4.8 -16.8,12.8 10.9,12.4 25.8,6.5 37.5,-14.4 30.7,-55.0 9.6,-67.3'],
  ['o', 348.1, GREEN, -5, 1, '-10.8,-50.4 -32.1,-33.3 -32.5,-5.7 -12.3,11.8 16.8,10.1 33.4,-7.7 32.5,-32.5 15.4,-48.9'],
  ['o', 414.6, RED, 3, -2, '33.4,-7.7 31.9,-33.8 11.7,-50.2 -16.4,-48.4 -33.7,-29.2 -31.8,-4.2 -12.3,11.8 15.2,10.8'],
  ['k', 479.2, GREEN, -4, 1, '-23.2,-63.6 -32.5,-46.9 -28.3,4.7 -13.2,12.9 26.1,9.2 33.6,-6.7 29.9,-43.0 9.5,-50.5 -2.2,-65.3'],
]
const FONT = { fontFamily: "'Coiny', 'Jua', sans-serif", fontWeight: 400, fontSize: 80, textAnchor: 'middle' }
const BASELINE = 70
// Filters and masks cover the whole logo, so fattened edges and shadows are never cut.
const AREA = { x: -30, y: -20, width: 570, height: 130 }

export default function FeltLogo({ className }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const glyph = ([ch, x, , tilt, dy], props) => (
    <text {...FONT} x={x} y={BASELINE + dy} transform={`rotate(${tilt} ${x} ${45 + dy})`} {...props}>
      {ch}
    </text>
  )
  return (
    <svg className={className} viewBox="-18 -4 539 100" role="img" aria-label="Felt Book 펠트북">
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
      {LETTERS.map((l, i) => (
        <g key={i} filter={`url(#lift${uid})`}>
          <g filter={`url(#felt${uid})`}>
            <polygon
              points={l[5]}
              fill="#fff"
              transform={`rotate(${l[3]} ${l[1]} ${45 + l[4]}) translate(${l[1]} ${BASELINE + l[4]})`}
            />
          </g>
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
