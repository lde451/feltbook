import { useId } from 'react'

// "Felt Book" logo: each letter cut from a different colour of felt, tilted a
// little as if laid by hand, with a running stitch inside its edge. Same build
// as the felt letter stickers (Coiny, fattened by a round stroke of its own
// colour, outline masked to the real edges for the stitch).
// [letter, centre x, colour, tilt in degrees, vertical nudge]
// Centres follow Coiny's advance widths with an 8-unit gap between letters.
const LETTERS = [
  ['F', 25.8, '#c8403f', -6, 0],
  ['e', 83.4, '#e9b949', 4, -2],
  ['l', 127.7, '#6a9e5f', -3, 1],
  ['t', 168.2, '#5b8fc7', 5, -1],
  ['B', 247.6, '#c8403f', 0, 0],
  ['o', 310.2, '#e98aa0', -5, 1],
  ['o', 368.6, '#e9b949', 3, -2],
  ['k', 425.2, '#6a9e5f', -4, 1],
]
const FONT = { fontFamily: "'Coiny', 'Jua', sans-serif", fontWeight: 400, fontSize: 80, textAnchor: 'middle' }
const BASELINE = 70
// Filters and masks cover the whole logo, so fattened edges and shadows are never cut.
const AREA = { x: -20, y: -10, width: 490, height: 110 }

export default function FeltLogo({ className }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const glyph = ([ch, x, , tilt, dy], props) => (
    <text {...FONT} x={x} y={BASELINE + dy} transform={`rotate(${tilt} ${x} ${45 + dy})`} {...props}>
      {ch}
    </text>
  )
  return (
    <svg className={className} viewBox="-10 4 468 84" role="img" aria-label="Felt Book 펠트북">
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
