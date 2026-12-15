import { useId } from 'react'

// "Felt Book" logo: each letter cut from red or green felt, tilted a little as
// if laid by hand, with a running stitch inside its edge, and stuck on a
// roughly cut piece of white felt. Same build as the felt letter stickers
// (Coiny, fattened by a round stroke of its own colour, outline masked to the
// real edges for the stitch).
// [letter, centre x, colour, tilt in degrees, vertical nudge]
// Centres follow Coiny's advance widths with a 16-unit gap, so the white
// pieces stay apart.
const RED = '#c8403f'
const GREEN = '#2f6b4f'
const LETTERS = [
  ['F', 25.8, RED, -6, 0],
  ['e', 91.4, GREEN, 4, -2],
  ['l', 143.7, RED, -3, 1],
  ['t', 192.2, GREEN, 5, -1],
  ['B', 277.6, RED, 0, 0],
  ['o', 348.1, GREEN, -5, 1],
  ['o', 414.6, RED, 3, -2],
  ['k', 479.2, GREEN, -4, 1],
]
const FONT = { fontFamily: "'Coiny', 'Jua', sans-serif", fontWeight: 400, fontSize: 80, textAnchor: 'middle' }
const BASELINE = 70
// Filters and masks cover the whole logo, so fattened edges and shadows are never cut.
const AREA = { x: -30, y: -20, width: 570, height: 130 }
// White felt piece around each letter, cut by hand: wider than the letter and wobbly.
const BACKING = '#fff'
const BACKING_WIDTH = 26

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
        {/* Slow, smooth noise pushes the edge in and out like an uneven scissor cut. */}
        <filter id={`cut${uid}`} filterUnits="userSpaceOnUse" {...AREA}>
          <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="14" xChannelSelector="R" yChannelSelector="G" />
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
            {glyph(l, { fill: BACKING, stroke: BACKING, strokeWidth: BACKING_WIDTH, strokeLinejoin: 'round', filter: `url(#cut${uid})` })}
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
