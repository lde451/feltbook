import { useId } from 'react'

// Thick hand stitching down the left edge of the front cover, like a
// hand-bound book. Drawn in page units (0-100) as real embroidery floss:
// twisted strands, round shading, fuzzy fibres, and each stitch sinking
// into a needle hole in the felt at both ends. Cream floss on dark felt,
// brown floss on light felt, so it always shows.

const X = 7
const TOP = 5.6
const BOTTOM = 94.6
const LEN = 4.7
const GAP = 2.7
const W = 2.1

// Same small wobble every render, so the stitches look hand-sewn but stay put.
function wobble(i, k) {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return s - Math.floor(s) - 0.5
}

function stitches() {
  const n = Math.floor((BOTTOM - TOP + GAP) / (LEN + GAP))
  const pitch = (BOTTOM - TOP - n * LEN) / (n - 1) + LEN
  return Array.from({ length: n }, (_, i) => ({
    x: X + wobble(i, 1) * 0.3,
    y: TOP + LEN / 2 + i * pitch + wobble(i, 2) * 0.25,
    len: LEN + wobble(i, 3) * 0.4,
    rot: wobble(i, 4) * 4,
  }))
}

// Thread outline centred on 0,0: a little fuller in the middle, pinched at
// the ends where it is pulled into the felt.
function threadPath(len) {
  const hw = W / 2
  const he = hw * 0.62
  const a = -len / 2
  const b = len / 2
  return [
    `M ${-he} ${a}`,
    `Q 0 ${a - hw * 0.5} ${he} ${a}`,
    `C ${hw * 1.05} ${a + hw * 0.9} ${hw * 1.05} ${b - hw * 0.9} ${he} ${b}`,
    `Q 0 ${b + hw * 0.5} ${-he} ${b}`,
    `C ${-hw * 1.05} ${b - hw * 0.9} ${-hw * 1.05} ${a + hw * 0.9} ${-he} ${a}`,
    'Z',
  ].join(' ')
}

function isLight(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex ?? '')
  if (!m) return false
  const n = parseInt(m[1], 16)
  return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) > 170
}

export default function CoverStitch({ bg }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (name) => `${name}${uid}`
  const light = isLight(bg)
  const thread = light ? '#7b5038' : '#f1e6cf'
  // Pale fibres catching the light; fainter on dark floss so it doesn't look dusty.
  const hl = light ? '#c99a74' : '#fff'
  const sh = light ? '#1e0f08' : '#6b5232'
  const grain = light ? '0 0 0 -0.7 0.3' : '0 0 0 -1.6 0.9'
  const list = stitches()

  return (
    <svg className="page__stitch" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        {/* Strands twisted around each other: diagonal ridges with a light and a dark side. */}
        <linearGradient id={id('ply')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={sh} stopOpacity="0.5" />
          <stop offset="0.25" stopColor={sh} stopOpacity="0.2" />
          <stop offset="0.5" stopColor={hl} stopOpacity="0.35" />
          <stop offset="0.7" stopColor={hl} stopOpacity="0.05" />
          <stop offset="0.9" stopColor={sh} stopOpacity="0.25" />
          <stop offset="1" stopColor={sh} stopOpacity="0.5" />
        </linearGradient>
        <pattern id={id('twist')} patternUnits="userSpaceOnUse" width="0.8" height="0.8" patternTransform="rotate(-34)">
          <rect width="0.8" height="0.8" fill={`url(#${id('ply')})`} />
        </pattern>
        {/* Round thread: dark at the sides, a soft highlight just left of centre. */}
        <linearGradient id={id('round')} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor={sh} stopOpacity="0.38" />
          <stop offset="0.2" stopColor={sh} stopOpacity="0.04" />
          <stop offset="0.38" stopColor={hl} stopOpacity="0.32" />
          <stop offset="0.55" stopColor={hl} stopOpacity="0" />
          <stop offset="0.82" stopColor={sh} stopOpacity="0.1" />
          <stop offset="1" stopColor={sh} stopOpacity="0.4" />
        </linearGradient>
        {/* Ends sink into the felt and fall into shadow. */}
        <linearGradient id={id('ends')} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.6" />
          <stop offset="0.14" stopColor="#000" stopOpacity="0.12" />
          <stop offset="0.24" stopColor="#000" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          <stop offset="0.88" stopColor="#000" stopOpacity="0.14" />
          <stop offset="1" stopColor="#000" stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id={id('hole')}>
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#000" stopOpacity="0.25" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <filter id={id('shadow')} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="0.28" />
        </filter>
        {/* Loose fibres: ragged edges and a fine fibre grain over the thread. */}
        <filter id={id('fibre')} x="-25%" y="-15%" width="150%" height="130%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="5 2.2" numOctaves="3" seed="7" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="0.22" xChannelSelector="R" yChannelSelector="G" result="ragged" />
          <feColorMatrix in="noise" type="matrix" values={`0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${grain}`} result="grain" />
          <feComposite in="grain" in2="ragged" operator="in" result="grainIn" />
          <feComposite in="grainIn" in2="ragged" operator="over" />
        </filter>
      </defs>

      {list.map((s, i) => {
        const d = threadPath(s.len)
        const end = s.len / 2
        return (
          <g key={i} transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`}>
            {/* Needle holes, the felt dipping where the thread goes through. */}
            <ellipse cx="0" cy={-end} rx={W * 0.66} ry={W * 0.42} fill={`url(#${id('hole')})`} />
            <ellipse cx="0" cy={end} rx={W * 0.66} ry={W * 0.42} fill={`url(#${id('hole')})`} />
            <path d={d} transform="translate(0.22 0.36)" fill="#000" fillOpacity="0.45" filter={`url(#${id('shadow')})`} />
            <g filter={`url(#${id('fibre')})`}>
              <path d={d} fill={thread} />
              <path d={d} fill={`url(#${id('twist')})`} />
              <path d={d} fill={`url(#${id('round')})`} />
              <path d={d} fill={`url(#${id('ends')})`} />
            </g>
          </g>
        )
      })}
    </svg>
  )
}
