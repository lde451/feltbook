import { useId } from 'react'

// Hand-drawn Christmas felt stickers. Each draws in a 100×100 box;
// `color` is the main felt colour the user picks.
const STITCH = {
  fill: 'none',
  stroke: '#fff',
  strokeOpacity: 0.85,
  strokeWidth: 1.6,
  strokeDasharray: '4 3',
  strokeLinecap: 'round',
}

function starPath(cx, cy, R, r, n = 5) {
  const pts = []
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R
    const a = (Math.PI / n) * i - Math.PI / 2
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')} Z`
}

// Each shape has a hand-drawn stitch line about 5 units inside its edge
// (scaling the outline around a centre point drifts outside on uneven shapes).
const HEART = 'M50 88 C20 66 8 50 8 32 C8 18 18 10 30 10 C40 10 46 16 50 24 C54 16 60 10 70 10 C82 10 92 18 92 32 C92 50 80 66 50 88 Z'
const HEART_STITCH = 'M50 81 C25 62 13 48 13 32 C13 21 21 15 30 15 C39 15 45 21 50 31 C55 21 61 15 70 15 C79 15 87 21 87 32 C87 48 75 62 50 81 Z'
const TREE = 'M50 4 L76 36 H63 L84 62 H67 L90 86 H10 L33 62 H16 L37 36 H24 Z'
const TREE_STITCH = 'M50 12 L68 32 H57 L76 58 H60 L81 81 H19 L40 58 H24 L43 32 H32 Z'
const STOCKING = 'M32 18 H66 V52 Q66 62 74 66 L84 72 Q96 82 86 92 Q78 98 64 92 L38 80 Q26 74 28 62 L32 52 Z'
const STOCKING_STITCH = 'M37 22 H61 V52 Q61 65 71 70 L81 76 Q89 82 84 87 Q78 92 66 87 L40 75 Q32 71 33 62 L37 52 Z'
const MITTEN = 'M30 84 V44 Q30 14 52 14 Q72 14 72 40 V54 L80 45 Q90 39 93 50 Q94 60 84 68 L72 80 V84 Z'
const MITTEN_STITCH = 'M35 80 V44 Q35 19 52 19 Q67 19 67 40 V60 L82 49 Q88 46 88 52 Q88 58 81 64 L67 76 V80'
const BELL = 'M50 12 Q57 12 57 19 Q77 25 79 56 L86 76 H14 L21 56 Q23 25 43 19 Q43 12 50 12 Z'
const BELL_STITCH = 'M50 24 Q72 28 74 56 L79 71 H21 L26 56 Q28 28 50 24 Z'
// Highlight tone for a coloured surface: same hue family and saturation,
// lifted in lightness and nudged slightly toward warm yellow, so light
// brightens the colour instead of washing it out with white.
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  let r = (n >> 16) / 255
  let g = ((n >> 8) & 255) / 255
  let b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return [h, s, l]
}

function glowTone(hex, lift = 0.5, maxLight = 0.9) {
  const [h, s, l] = hexToHsl(hex)
  // Pull the hue up to 12° toward 45° (warm yellow), the short way round.
  const toWarm = ((45 - h + 540) % 360) - 180
  const hue = (h + Math.max(-12, Math.min(12, toWarm)) + 360) % 360
  const light = Math.min(maxLight, l + (1 - l) * lift)
  return `hsl(${hue.toFixed(0)} ${(Math.min(1, s * 1.05) * 100).toFixed(0)}% ${(light * 100).toFixed(0)}%)`
}

// Plain cotton sewing thread crossing the holes in an X: flat thread colour,
// no shading of its own, only a faint shadow where it lies on the button.
const ROUND_STRANDS = [
  'M57.5 42.5 L42.5 57.5', // underneath: top right to bottom left
  'M42.5 42.5 L57.5 57.5', // on top: top left to bottom right
]

function Thread({ color, uid, strands = ROUND_STRANDS }) {
  return (
    <>
      <defs>
        <filter id={`threadShadow${uid}`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
      </defs>
      {strands.map((d) => (
        <g key={d}>
          <path d={d} stroke="#000" strokeOpacity="0.16" strokeWidth="3.6" strokeLinecap="round" transform="translate(0.5 0.8)" filter={`url(#threadShadow${uid})`} />
          <path d={d} stroke={color} strokeWidth="3.4" strokeLinecap="round" />
        </g>
      ))}
    </>
  )
}

const BUTTON_HOLES = [
  [42.5, 42.5],
  [57.5, 42.5],
  [42.5, 57.5],
  [57.5, 57.5],
]
const HOLE_R = 5
// [radius, grey level]: grey is height (white = top of the rim).
const BUTTON_HEIGHT = [
  [0, 140],
  [31.5, 140],
  [33.5, 204],
  [36, 247],
  [39, 255],
  [42, 204],
  [44, 150],
]
// Rim-top arc from lower left, through upper left, to top right.
const RIM_ARC = 'M22 76 A38 38 0 0 1 76 22'
const GLOSS_ARC = 'M13.3 59.8 A38 38 0 0 1 37 14.3'
// Inner wall of the rim, lower right, just above the dish edge (r 31.5).
const WALL_ARC = 'M82.9 52.5 A33 33 0 0 1 52.5 82.9'
const CANE = 'M64 92 V36 A17 17 0 0 0 30 36 V44'
const LEAF = 'M50 52 Q34 28 8 34 Q16 42 12 50 Q22 50 22 60 Q34 54 50 52 Z'

// Patterns for buttons, painted under the plastic shading.
export const BUTTON_PATTERNS = [
  { key: 'none', name: '민무늬' },
  { key: 'gingham', name: '체크' },
  { key: 'dots', name: '물방울' },
  { key: 'stripe', name: '줄무늬' },
]

function ButtonPattern({ id, kind, c }) {
  if (kind === 'gingham') {
    // White cloth with see-through bands of the colour; crossings come out deeper.
    return (
      <pattern id={id} patternUnits="userSpaceOnUse" x="-5.5" y="-5.5" width="22" height="22">
        <rect width="22" height="22" fill="#fffdf8" />
        <rect width="11" height="22" fill={c} opacity="0.5" />
        <rect width="22" height="11" fill={c} opacity="0.5" />
      </pattern>
    )
  }
  if (kind === 'dots') {
    return (
      <pattern id={id} patternUnits="userSpaceOnUse" width="14" height="14">
        <rect width="14" height="14" fill={c} />
        <circle cx="3.5" cy="3.5" r="2.6" fill="#fffdf8" />
        <circle cx="10.5" cy="10.5" r="2.6" fill="#fffdf8" />
      </pattern>
    )
  }
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" y="-4" width="18" height="18">
      <rect width="18" height="18" fill={c} />
      <rect width="18" height="8" fill="#fffdf8" opacity="0.8" />
    </pattern>
  )
}

// Clear resin over a printed pattern (the gingham): the print is a touch soft
// under the coat, the shading is gentler, and the coat adds a crisp white
// gloss on the lit rim plus a reflection crescent inside the dish.
function ResinCoat({ uid, outer, dish }) {
  const box = { filterUnits: 'userSpaceOnUse', x: -10, y: -10, width: 120, height: 120 }
  return (
    <>
      <defs>
        <filter id={`resinRim${uid}`} {...box}>
          <Inset d={2.6} result="top" />
          <feOffset in="top" dx="0.9" dy="0.9" result="topShift" />
          <feComposite in="top" in2="topShift" operator="out" result="band" />
          <feGaussianBlur in="band" stdDeviation="0.25" result="bandSoft" />
          <feComposite in="bandSoft" in2="bandSoft" operator="arithmetic" k2="1.6" result="bandDense" />
          <feFlood floodColor="#fff" />
          <feComposite in2="bandDense" operator="in" />
        </filter>
        <filter id={`resinShine${uid}`} {...box}>
          <feOffset in="SourceAlpha" dx="4" dy="4" result="shift" />
          <feComposite in="SourceAlpha" in2="shift" operator="out" result="band" />
          <feGaussianBlur in="band" stdDeviation="0.6" result="bandSoft" />
          <feFlood floodColor="#fff" />
          <feComposite in2="bandSoft" operator="in" />
        </filter>
        {/* Clear edge: light comes through the resin all round the outline. */}
        <filter id={`resinEdge${uid}`} {...box}>
          <Inset d={3.2} result="inner" />
          <feComposite in="SourceAlpha" in2="inner" operator="out" result="band" />
          <feGaussianBlur in="band" stdDeviation="0.8" result="bandSoft" />
          <feComposite in="bandSoft" in2="SourceAlpha" operator="in" result="edge" />
          <feFlood floodColor="#fff" />
          <feComposite in2="edge" operator="in" />
        </filter>
        <radialGradient id={`resinGrad${uid}`} gradientUnits="userSpaceOnUse" cx="22" cy="24" r="46">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`resinFade${uid}`}>
          <rect x="-10" y="-10" width="120" height="120" fill={`url(#resinGrad${uid})`} />
        </mask>
      </defs>
      <g opacity="0.35" filter={`url(#resinEdge${uid})`}>{outer('#fff')}</g>
      <g mask={`url(#resinFade${uid})`}>
        <g opacity="0.9" filter={`url(#resinRim${uid})`}>{outer('#fff')}</g>
        <g opacity="0.8" filter={`url(#resinShine${uid})`}>{dish('#fff')}</g>
      </g>
    </>
  )
}

function PatternSoften({ uid }) {
  return (
    <filter id={`patSoft${uid}`} filterUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
      <feGaussianBlur in="SourceGraphic" stdDeviation="0.45" result="b" />
      <feComposite in="b" in2="SourceAlpha" operator="in" />
    </filter>
  )
}

// ---- Shaped plastic buttons ----
// Same plastic as the round button, but the height map is built from the
// shape itself inside a filter: a blurred outline gives the rounded outer
// rise, and the outline eroded by `rim` gives the flat dish one step lower.
// The rim highlight and the lit inner wall are thin bands found the same way.

function roundStar(cx, cy, R, r) {
  return starPath(cx, cy, R, r)
}

function scallopedSquare() {
  const bumps = []
  for (let i = 0; i < 6; i++) {
    const t = 20 + i * 12
    bumps.push([t, 13], [t, 87], [13, t], [87, t])
  }
  return (fill) => (
    <>
      <rect x="13" y="13" width="74" height="74" rx="8" fill={fill} />
      {bumps.map(([x, y]) => (
        <circle key={`${x},${y}`} cx={x} cy={y} r="5" fill={fill} />
      ))}
    </>
  )
}

// Each shape also has a dish: the same outline shrunk toward its middle
// (or, for the bear and the biscuit, a matching simpler inner shape), so the
// raised rim keeps the outline's character and stays thick all round.
const scaled = (shape, k, cx, cy) => (fill) => (
  <g transform={`translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`}>{shape(fill)}</g>
)

const flowerShape = (fill) => (
  <>
    {[0, 1, 2, 3, 4].map((i) => {
      const a = (Math.PI * 2 * i) / 5 - Math.PI / 2
      return <circle key={i} cx={50 + 25 * Math.cos(a)} cy={51 + 25 * Math.sin(a)} r="20" fill={fill} />
    })}
    <circle cx="50" cy="51" r="27" fill={fill} />
  </>
)
const starShape = (fill) => (
  <path d={starPath(50, 54, 40, 21)} fill={fill} stroke={fill} strokeWidth="10" strokeLinejoin="round" />
)
const heartShape = (fill) => <path d={HEART} fill={fill} />
const cloverShape = (fill) => (
  <>
    {[
      [33, 33],
      [67, 33],
      [33, 67],
      [67, 67],
    ].map(([x, y]) => (
      <circle key={`${x}${y}`} cx={x} cy={y} r="20" fill={fill} />
    ))}
    <circle cx="50" cy="50" r="18" fill={fill} />
  </>
)

const BUTTON_SHAPES = {
  btnHeart: {
    name: '하트 단추',
    color: '#f4b6c2',
    shape: heartShape,
    dish: scaled(heartShape, 0.72, 50, 49),
    holes: [
      [43, 47],
      [57, 47],
    ],
    holeR: 4.2,
  },
  btnFlower: {
    name: '꽃 단추',
    color: '#f8e08e',
    shape: flowerShape,
    dish: scaled(flowerShape, 0.7, 50, 51),
    holes: [
      [44, 45],
      [56, 45],
      [44, 57],
      [56, 57],
    ],
    holeR: 3.6,
  },
  btnStar: {
    name: '별 단추',
    color: '#a9cfea',
    shape: starShape,
    dish: scaled(starShape, 0.68, 50, 54),
    holes: [
      [44.5, 54],
      [55.5, 54],
    ],
    holeR: 3.4,
  },
  btnSquare: {
    name: '네모 단추',
    color: '#f9c9a4',
    shape: scallopedSquare(),
    dish: (fill) => <rect x="23" y="23" width="54" height="54" rx="7" fill={fill} />,
    holes: BUTTON_HOLES,
    holeR: 4.4,
  },
  btnBear: {
    name: '곰돌이 단추',
    color: '#c99a6e',
    shape: (fill) => (
      <>
        <circle cx="24" cy="27" r="14" fill={fill} />
        <circle cx="76" cy="27" r="14" fill={fill} />
        <circle cx="50" cy="56" r="36" fill={fill} />
      </>
    ),
    dish: (fill) => (
      <>
        <circle cx="23" cy="26" r="5" fill={fill} />
        <circle cx="77" cy="26" r="5" fill={fill} />
        <circle cx="50" cy="57" r="24" fill={fill} />
      </>
    ),
    holes: [
      [43, 58],
      [57, 58],
    ],
    holeR: 4.4,
  },
  btnClover: {
    name: '클로버 단추',
    color: '#8fc98a',
    shape: cloverShape,
    dish: scaled(cloverShape, 0.7, 50, 50),
    holes: [
      [45, 45],
      [55, 45],
      [45, 55],
      [55, 55],
    ],
    holeR: 3.2,
  },
}

// Thread strands for the holes: an X for four holes, one stitch for two.
function strandsFor(holes) {
  if (holes.length === 4) {
    const [tl, tr, bl, br] = holes
    return [`M${tr[0]} ${tr[1]} L${bl[0]} ${bl[1]}`, `M${tl[0]} ${tl[1]} L${br[0]} ${br[1]}`]
  }
  const [a, b] = holes
  return [`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`]
}

// Rounded inset of the shape by about `d` units, built inside a filter:
// blur the outline and keep only what stays nearly opaque. (feMorphology
// erodes with a square kernel, which leaves boxy corners.)
function Inset({ d, result }) {
  return (
    <>
      <feGaussianBlur in="SourceAlpha" stdDeviation={d / 1.5} result={`${result}Blur`} />
      <feComponentTransfer in={`${result}Blur`} result={result}>
        <feFuncA type="linear" slope="16" intercept={1 - 16 * 0.93} />
      </feComponentTransfer>
    </>
  )
}

function ShapedButton({ def, c, uid, thread, pattern }) {
  const { shape, dish, holes, holeR } = def
  const glow = glowTone(c)
  const gloss = glowTone(c, 0.95, 0.985)
  const wallGlow = glowTone(c, 0.65, 0.93)
  const patterned = Boolean(pattern && pattern !== 'none')
  const fill = patterned ? `url(#pat${uid})` : c
  const resin = pattern === 'gingham'
  const box = { filterUnits: 'userSpaceOnUse', x: -10, y: -10, width: 120, height: 120 }
  return (
    <>
      <defs>
        {patterned && <ButtonPattern id={`pat${uid}`} kind={pattern} c={c} />}
        {resin && <PatternSoften uid={uid} />}
        <mask id={`holes${uid}`}>
          <rect x="-10" y="-10" width="120" height="120" fill="#fff" />
          {holes.map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={holeR} fill="#000" />
          ))}
        </mask>
        <mask id={`wall${uid}`}>
          {holes.map(([x, y]) => (
            <g key={`${x}${y}`}>
              <circle cx={x} cy={y} r={holeR} fill="#fff" />
              <circle cx={x + 1.4} cy={y + 1.4} r={holeR} fill="#000" />
            </g>
          ))}
        </mask>
        <filter id={`contact${uid}`} {...box}>
          <feGaussianBlur stdDeviation="0.7" />
        </filter>
        <filter id={`soft${uid}`} {...box}>
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <filter id={`plastic${uid}`} {...box} colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="outer" />
          {/* Dish = the black part of the source (outer shape white, dish black). */}
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 1 0" result="dishRaw" />
          <feGaussianBlur in="dishRaw" stdDeviation="0.9" result="dish" />
          <feComposite in="outer" in2="dish" operator="arithmetic" k2="1" k3="-0.45" result="heightRaw" />
          <feGaussianBlur in="heightRaw" stdDeviation="0.5" result="height" />
          <feDiffuseLighting in="height" surfaceScale="6" diffuseConstant="1" lightingColor="#fff" result="diffuse">
            <feDistantLight azimuth="225" elevation="60" />
          </feDiffuseLighting>
          {patterned ? (
            // Shading only (grey); it multiplies over the patterned fill below.
            <feComposite in="diffuse" in2="diffuse" operator="arithmetic" k2={resin ? 0.38 : 0.5} k4={resin ? 0.62 : 0.5} result="soft" />
          ) : (
            <>
              <feFlood floodColor={c} />
              <feComposite in2="SourceAlpha" operator="in" result="base" />
              <feBlend in="diffuse" in2="base" mode="multiply" result="lit" />
              <feComposite in="lit" in2="base" operator="arithmetic" k2="0.5" k3="0.5" result="soft" />
            </>
          )}
          <feComposite in="soft" in2="SourceAlpha" operator="in" />
        </filter>
        {/* Rim top: a band on the upper-left side, a little inside the edge. */}
        <filter id={`rimHl${uid}`} {...box}>
          <Inset d={4.5} result="top" />
          <feOffset in="top" dx="1.4" dy="1.4" result="topShift" />
          <feComposite in="top" in2="topShift" operator="out" result="band" />
          <feGaussianBlur in="band" stdDeviation="0.35" result="bandSoft" />
          <feFlood floodColor={glow} />
          <feComposite in2="bandSoft" operator="in" />
        </filter>
        <filter id={`rimGloss${uid}`} {...box}>
          <Inset d={5} result="top" />
          <feOffset in="top" dx="0.8" dy="0.8" result="topShift" />
          <feComposite in="top" in2="topShift" operator="out" result="band" />
          <feGaussianBlur in="band" stdDeviation="0.15" result="bandSoft" />
          {/* Stack the thin band on itself so it reads as a dense, glossy streak. */}
          <feComposite in="bandSoft" in2="bandSoft" operator="arithmetic" k2="1.8" result="bandDense" />
          <feFlood floodColor={gloss} />
          <feComposite in2="bandDense" operator="in" />
        </filter>
        {/* Inner wall of the rim facing the light: just outside the dish, lower right. */}
        <filter id={`wallHl${uid}`} {...box}>
          {/* Dish = the black part of the source (outer shape white, dish black). */}
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1 0 0 1 0" result="dish" />
          <feOffset in="dish" dx="1.2" dy="1.2" result="dishShift" />
          <feComposite in="dishShift" in2="dish" operator="out" result="band" />
          <feGaussianBlur in="band" stdDeviation="0.35" result="bandSoft" />
          <feFlood floodColor={wallGlow} />
          <feComposite in2="bandSoft" operator="in" />
        </filter>
        <radialGradient id={`hlGrad${uid}`} gradientUnits="userSpaceOnUse" cx="18" cy="26" r="44">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`hlFade${uid}`}>
          <rect width="100" height="100" fill={`url(#hlGrad${uid})`} />
        </mask>
        <radialGradient id={`wlGrad${uid}`} gradientUnits="userSpaceOnUse" cx="72" cy="72" r="28">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id={`wlFade${uid}`}>
          <rect width="100" height="100" fill={`url(#wlGrad${uid})`} />
        </mask>
      </defs>
      <g mask={`url(#holes${uid})`}>
        <g transform="translate(2.2 3.6)" opacity="0.2" filter={`url(#soft${uid})`}>
          {shape('#000')}
        </g>
        <g transform="translate(0.6 1)" opacity="0.35" filter={`url(#contact${uid})`}>
          {shape('#000')}
        </g>
        {patterned && <g filter={resin ? `url(#patSoft${uid})` : undefined}>{shape(fill)}</g>}
        <g filter={`url(#plastic${uid})`} style={patterned ? { mixBlendMode: 'multiply' } : undefined}>
          {shape('#fff')}
          {dish('#000')}
        </g>
        <g mask={`url(#hlFade${uid})`}>
          <g opacity="0.7" filter={`url(#rimHl${uid})`}>{shape('#fff')}</g>
          <g filter={`url(#rimGloss${uid})`}>{shape('#fff')}</g>
        </g>
        <g mask={`url(#wlFade${uid})`} opacity="0.9" filter={`url(#wallHl${uid})`}>
          {shape('#fff')}
          {dish('#000')}
        </g>
        {resin && <ResinCoat uid={uid} outer={shape} dish={dish} />}
      </g>
      <g mask={`url(#wall${uid})`}>
        <rect width="100" height="100" fill={fill} />
        <rect width="100" height="100" fill="#000" opacity="0.28" />
      </g>
      {holes.map(([x, y]) => (
        <path
          key={`lip${x}${y}`}
          d={`M${x + holeR} ${y} A${holeR} ${holeR} 0 0 1 ${x} ${y + holeR}`}
          fill="none"
          stroke={glow}
          strokeOpacity="0.5"
          strokeWidth="0.9"
        />
      ))}
      <Thread color={thread} uid={uid} strands={strandsFor(holes)} />
    </>
  )
}

// ---- Everyday and extra Christmas felt stickers ----
// Same felt look as the Christmas set: flat felt pieces layered on top of
// each other, with a running stitch a few units inside the edge.
const CREAM = '#fffdf8'
const INK = '#3b2f2a'
const LEAF_GREEN = '#6a9e5f'
const STEM_BROWN = '#8b5a3c'
const BLUSH = '#f2a5a5'

// White stitches disappear on pale felt, so pale pieces get tan thread.
function stitchOn(hex) {
  const n = parseInt(hex.slice(1), 16)
  const lum = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
  return lum > 205 ? '#c9b8a6' : '#fff'
}
const stitch = (c) => ({ ...STITCH, stroke: stitchOn(c) })

const BERRY = 'M50 93 C34 88 15 70 15 50 C15 36 26 29 38 31 C43 32 47 33 50 33 C53 33 57 32 62 31 C74 29 85 36 85 50 C85 70 66 88 50 93 Z'
const BERRY_SEEDS = [
  [32, 48], [50, 46], [68, 48], [40, 60], [60, 60], [28, 62], [72, 62], [50, 72], [38, 74], [62, 74], [50, 84],
]
const APPLE = 'M50 30 C40 22 18 22 14 44 C10 66 28 92 42 90 C46 89 48 87 50 87 C52 87 54 89 58 90 C72 92 90 66 86 44 C82 22 60 22 50 30 Z'
const APPLE_STITCH = 'M50 37 C41 29 22 30 20 46 C17 64 31 84 42 83 C46 82 48 81 50 81 C52 81 54 82 58 83 C69 84 83 64 80 46 C78 30 59 29 50 37 Z'
const CLOUD_STITCH = 'M27 72 H73 Q82 72 82 62 Q82 49 70 48 Q67 33 50 33 Q34 33 31 48 Q18 49 18 62 Q18 72 27 72 Z'
const SPARKLE = 'M50 6 Q54 46 94 50 Q54 54 50 94 Q46 54 6 50 Q46 46 50 6 Z'
const SPARKLE_STITCH = 'M50 20 Q53 47 80 50 Q53 53 50 80 Q47 53 20 50 Q47 47 50 20 Z'

const cloudShape = (fill, k = 1, dx = 0, dy = 0) => (
  <g fill={fill} transform={`translate(${dx} ${dy}) scale(${k})`}>
    <circle cx="30" cy="60" r="18" />
    <circle cx="50" cy="48" r="22" />
    <circle cx="72" cy="58" r="18" />
    <rect x="14" y="58" width="72" height="20" rx="10" />
  </g>
)

// Leaf of the four-leaf clover: the heart, shrunk around its tip and moved so
// the tip sits on the clover's middle.
const cloverLeaf = (fill, angle) => (
  <path key={angle} d={HEART} fill={fill} transform={`rotate(${angle} 50 50) translate(50 50) scale(0.42) translate(-50 -88)`} />
)

// Point on the bunting string (a symmetric quadratic curve, so x is linear in t).
function buntingAt(x) {
  const t = (x - 4) / 92
  return { y: 22 + 48 * t * (1 - t), slope: (Math.atan((48 - 96 * t) / 92) * 180) / Math.PI }
}

// Petal centres around the middle, starting straight up.
function petals(n, dist, cy = 50) {
  return Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2
    return { a, x: 50 + dist * Math.cos(a), y: cy + dist * Math.sin(a) }
  })
}
// Quilted stitch following the outer edge of one round petal.
const petalArc = ({ a, x, y }, r, spread = 1.05) => {
  const p = (t) => `${(x + r * Math.cos(t)).toFixed(1)} ${(y + r * Math.sin(t)).toFixed(1)}`
  return `M${p(a - spread)} A${r} ${r} 0 0 1 ${p(a + spread)}`
}

const EXTRA_STICKERS = {
  strawberry: {
    name: '딸기',
    group: 'daily',
    color: '#d9474b',
    draw: (c) => (
      <>
        <path d={BERRY} fill={c} />
        {BERRY_SEEDS.map(([x, y]) => (
          <ellipse key={`${x}${y}`} cx={x} cy={y} rx="1.7" ry="2.8" fill="#fff3c4" />
        ))}
        <path d={starPath(50, 32, 22, 8)} fill={LEAF_GREEN} stroke={LEAF_GREEN} strokeWidth="3" strokeLinejoin="round" />
        <path d="M50 26 Q51 14 58 8" fill="none" stroke={LEAF_GREEN} strokeWidth="5" strokeLinecap="round" />
      </>
    ),
  },
  cherry: {
    name: '체리',
    group: 'daily',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M34 62 Q38 34 60 14 M66 58 Q64 34 60 14" fill="none" stroke="#5f7d3a" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="74" cy="16" rx="14" ry="7" transform="rotate(-20 74 16)" fill={LEAF_GREEN} />
        <path d="M63 19 Q74 14 86 12" fill="none" {...stitch(LEAF_GREEN)} />
        <circle cx="34" cy="70" r="19" fill={c} />
        <circle cx="68" cy="66" r="19" fill={c} />
        <path d="M23 66 A12 12 0 0 1 33 57" {...stitch(c)} />
        <path d="M57 62 A12 12 0 0 1 67 53" {...stitch(c)} />
      </>
    ),
  },
  apple: {
    name: '사과',
    group: 'daily',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M50 32 Q49 18 54 9" fill="none" stroke={STEM_BROWN} strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="66" cy="18" rx="13" ry="6.5" transform="rotate(-25 66 18)" fill={LEAF_GREEN} />
        <path d="M56 22 Q66 18 77 13" fill="none" {...stitch(LEAF_GREEN)} />
        <path d={APPLE} fill={c} />
        <path d={APPLE_STITCH} {...stitch(c)} />
      </>
    ),
  },
  cake: {
    name: '케이크',
    group: 'daily',
    color: '#f4b6c2',
    draw: (c) => (
      <>
        <ellipse cx="50" cy="88" rx="44" ry="7" fill="#efe3d0" />
        <rect x="18" y="44" width="64" height="42" rx="6" fill="#f6dfb8" />
        <rect x="18" y="64" width="64" height="7" fill={CREAM} />
        <path d="M23 80 H77" {...stitch('#f6dfb8')} />
        <path
          d="M18 52 V46 Q18 38 26 38 H74 Q82 38 82 46 V54 Q78 60 74 54 Q70 49 66 57 Q62 63 58 54 Q54 48 50 56 Q46 62 42 54 Q38 48 34 57 Q30 63 26 54 Q22 48 18 52 Z"
          fill={c}
        />
        <path d="M24 44 H76" {...stitch(c)} />
        <rect x="46.5" y="16" width="7" height="22" rx="2" fill="#a9cfea" />
        <path d="M50 3 Q56 10 50 15 Q44 10 50 3 Z" fill="#f8c860" />
        {[30, 70].map((x) => (
          <g key={x}>
            <path d={`M${x} 40 C${x - 8} 37 ${x - 8} 28 ${x - 4} 27 C${x - 2} 26 ${x + 2} 26 ${x + 4} 27 C${x + 8} 28 ${x + 8} 37 ${x} 40 Z`} fill="#d9474b" />
            <path d={`M${x - 4} 27 L${x} 24 L${x + 4} 27`} fill="none" stroke={LEAF_GREEN} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      </>
    ),
  },
  cupcake: {
    name: '컵케이크',
    group: 'daily',
    color: '#a9cfea',
    draw: (c) => (
      <>
        <path d="M22 56 H78 L69 92 H31 Z" fill={c} />
        <path d="M36 60 L39 88 M50 60 V88 M64 60 L61 88" {...stitch(c)} />
        <g fill={CREAM}>
          <circle cx="29" cy="52" r="12" />
          <circle cx="43" cy="42" r="14" />
          <circle cx="58" cy="42" r="14" />
          <circle cx="71" cy="52" r="12" />
          <circle cx="50" cy="30" r="12" />
          <rect x="17" y="50" width="66" height="11" rx="5.5" />
        </g>
        {[
          [32, 48, '#f4b6c2', 30],
          [45, 36, '#f8e08e', -40],
          [60, 50, '#a8dcc5', 60],
          [66, 40, '#f4b6c2', -20],
          [40, 54, '#cdb8e8', 10],
        ].map(([x, y, col, r]) => (
          <rect key={`${x}${y}`} x={x - 3.5} y={y - 1.4} width="7" height="2.8" rx="1.4" fill={col} transform={`rotate(${r} ${x} ${y})`} />
        ))}
        <path d="M50 16 Q52 8 58 5" fill="none" stroke="#5f7d3a" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="50" cy="20" r="7" fill="#c8403f" />
      </>
    ),
  },
  cloud: {
    name: '구름',
    group: 'nature',
    color: CREAM,
    draw: (c) => (
      <>
        {cloudShape(c)}
        <path d={CLOUD_STITCH} {...stitch(c)} />
      </>
    ),
  },
  rainbow: {
    name: '무지개',
    group: 'nature',
    color: '#f4b6c2',
    draw: (c) => (
      <>
        {[
          [40, c],
          [32, '#f9c9a4'],
          [24, '#f8e08e'],
          [16, '#a9cfea'],
        ].map(([r, col]) => (
          <path key={r} d={`M${50 - r} 74 A${r} ${r} 0 0 1 ${50 + r} 74`} fill="none" stroke={col} strokeWidth="8.4" />
        ))}
        <path d="M10 74 A40 40 0 0 1 90 74" {...stitch(c)} />
        {cloudShape(CREAM, 0.36, -1, 52)}
        {cloudShape(CREAM, 0.36, 65, 52)}
      </>
    ),
  },
  moon: {
    name: '달',
    group: 'nature',
    color: '#f8e08e',
    draw: (c, uid) => (
      <>
        <defs>
          <mask id={`moon${uid}`}>
            <circle cx="50" cy="50" r="40" fill="#fff" />
            <circle cx="66" cy="40" r="32" fill="#000" />
          </mask>
          <mask id={`moonIn${uid}`}>
            <circle cx="50" cy="50" r="35" fill="#fff" />
            <circle cx="66" cy="40" r="37" fill="#000" />
          </mask>
        </defs>
        <circle cx="50" cy="50" r="40" fill={c} mask={`url(#moon${uid})`} />
        <circle cx="50" cy="50" r="35" mask={`url(#moonIn${uid})`} {...stitch(c)} />
        <path d="M20 54 Q24 58 28 54" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <ellipse cx="26" cy="63" rx="4.5" ry="2.8" fill={BLUSH} />
        <path d={starPath(84, 22, 9, 4)} fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
  },
  sparkle: {
    name: '반짝이',
    group: 'nature',
    color: '#f8e08e',
    draw: (c) => (
      <>
        <path d={SPARKLE} fill={c} />
        <path d={SPARKLE_STITCH} {...stitch(c)} strokeLinejoin="round" />
      </>
    ),
  },
  flower: {
    name: '꽃',
    group: 'nature',
    color: '#f4b6c2',
    draw: (c) => {
      // Five clearly separate round petals with deep notches between them.
      const ps = petals(5, 29, 51)
      return (
        <>
          {ps.map((q, i) => (
            <circle key={i} cx={q.x} cy={q.y} r="18" fill={c} />
          ))}
          <circle cx="50" cy="51" r="19" fill={c} />
          {ps.map((q, i) => (
            <path key={`s${i}`} d={petalArc(q, 12, 1.55)} {...stitch(c)} />
          ))}
        </>
      )
    },
  },
  clover: {
    name: '네잎클로버',
    group: 'nature',
    color: '#6a9e5f',
    draw: (c) => (
      <>
        <path d="M52 56 Q58 76 70 92" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" />
        {[0, 90, 180, 270].map((a) => cloverLeaf(c, a + 45))}
        {[0, 90, 180, 270].map((a) => (
          <path key={`v${a}`} d="M50 46 V26" transform={`rotate(${a + 45} 50 50)`} {...stitch(c)} />
        ))}
      </>
    ),
  },
  mushroom: {
    name: '버섯',
    group: 'nature',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M37 58 Q33 84 39 92 H61 Q67 84 63 58 Z" fill="#f7f0e1" />
        <path d="M42 64 Q39 82 43 87 H57 Q61 82 58 64" {...stitch('#f7f0e1')} />
        <path d="M8 60 Q8 16 50 14 Q92 16 92 60 Q92 66 85 66 H15 Q8 66 8 60 Z" fill={c} />
        <path d="M16 60 H84" {...stitch(c)} />
        <g fill={CREAM}>
          <circle cx="30" cy="38" r="7" />
          <circle cx="53" cy="28" r="6" />
          <circle cx="72" cy="42" r="8" />
          <circle cx="47" cy="50" r="5" />
          <circle cx="18" cy="54" r="3.5" />
          <circle cx="84" cy="56" r="3.5" />
        </g>
      </>
    ),
  },
  bunting: {
    name: '가랜드',
    group: 'deco',
    color: '#f4b6c2',
    draw: (c) => (
      <>
        <path d="M4 22 Q50 46 96 22" fill="none" stroke={STEM_BROWN} strokeWidth="2.4" strokeLinecap="round" />
        {[
          [18, c],
          [39, '#f8e08e'],
          [61, c],
          [82, '#a9cfea'],
        ].map(([x, col]) => {
          const { y, slope } = buntingAt(x)
          return (
            <g key={x} transform={`rotate(${slope} ${x} ${y})`}>
              <path d={`M${x - 11} ${y - 1} H${x + 11} L${x} ${y + 38} Z`} fill={col} strokeLinejoin="round" stroke={col} strokeWidth="2" />
              <path d={`M${x - 6} ${y + 3.5} H${x + 6} L${x} ${y + 24} Z`} {...stitch(col)} strokeLinejoin="round" />
            </g>
          )
        })}
      </>
    ),
  },
  letter: {
    name: '편지',
    group: 'deco',
    color: '#f7f0e1',
    draw: (c) => (
      <>
        <rect x="8" y="22" width="84" height="58" rx="5" fill={c} />
        <path d="M10 77 L42 52 M90 77 L58 52" fill="none" stroke="#000" strokeOpacity="0.12" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M8 27 Q8 22 13 22 H87 Q92 22 92 27 L54 58 Q50 61 46 58 Z" fill={c} />
        <path d="M8 27 Q8 22 13 22 H87 Q92 22 92 27 L54 58 Q50 61 46 58 Z" fill="#000" opacity="0.07" />
        <path d="M15 28 L48 54 Q50 55.5 52 54 L85 28" {...stitch(c)} strokeLinejoin="round" />
        <rect x="13" y="27" width="74" height="48" rx="3" {...stitch(c)} />
        <path d={HEART} fill="#d9474b" transform="translate(50 60) scale(0.2) translate(-50 -50)" />
      </>
    ),
  },
  notes: {
    name: '음표',
    group: 'deco',
    color: '#2c3e66',
    draw: (c) => (
      <g fill={c}>
        <ellipse cx="28" cy="76" rx="12" ry="9" transform="rotate(-20 28 76)" />
        <ellipse cx="70" cy="68" rx="12" ry="9" transform="rotate(-20 70 68)" />
        <rect x="34" y="24" width="6" height="52" rx="2" />
        <rect x="76" y="16" width="6" height="52" rx="2" />
        <path d="M34 22 L82 12 V26 L34 36 Z" />
        <ellipse cx="28" cy="76" rx="6" ry="3.6" transform="rotate(-20 28 76)" {...stitch(c)} />
        <ellipse cx="70" cy="68" rx="6" ry="3.6" transform="rotate(-20 70 68)" {...stitch(c)} />
      </g>
    ),
  },
  bear: {
    name: '곰돌이',
    group: 'friends',
    color: '#c99a6e',
    draw: (c) => (
      <>
        <circle cx="22" cy="28" r="14" fill={c} />
        <circle cx="78" cy="28" r="14" fill={c} />
        <circle cx="22" cy="28" r="7" fill="#f2c4c0" />
        <circle cx="78" cy="28" r="7" fill="#f2c4c0" />
        <ellipse cx="50" cy="56" rx="38" ry="34" fill={c} />
        <ellipse cx="50" cy="56" rx="32" ry="28" {...stitch(c)} />
        <ellipse cx="50" cy="68" rx="15" ry="11" fill="#f7ead8" />
        <ellipse cx="50" cy="63" rx="5" ry="3.6" fill={INK} />
        <path d="M50 66 V70 M50 70 Q46 74 43 71 M50 70 Q54 74 57 71" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <circle cx="35" cy="52" r="3.4" fill={INK} />
        <circle cx="65" cy="52" r="3.4" fill={INK} />
        <ellipse cx="28" cy="64" rx="6" ry="3.6" fill={BLUSH} />
        <ellipse cx="72" cy="64" rx="6" ry="3.6" fill={BLUSH} />
      </>
    ),
  },
  bunny: {
    name: '토끼',
    group: 'friends',
    color: CREAM,
    draw: (c) => (
      <>
        <ellipse cx="35" cy="28" rx="10" ry="24" transform="rotate(-10 35 28)" fill={c} />
        <ellipse cx="65" cy="28" rx="10" ry="24" transform="rotate(10 65 28)" fill={c} />
        <ellipse cx="35" cy="30" rx="4.5" ry="15" transform="rotate(-10 35 30)" fill="#f4b6c2" />
        <ellipse cx="65" cy="30" rx="4.5" ry="15" transform="rotate(10 65 30)" fill="#f4b6c2" />
        <ellipse cx="50" cy="64" rx="36" ry="30" fill={c} />
        <ellipse cx="50" cy="64" rx="30" ry="24" {...stitch(c)} />
        <circle cx="38" cy="62" r="3.2" fill={INK} />
        <circle cx="62" cy="62" r="3.2" fill={INK} />
        <path d="M47 67 H53 L50 70 Z" fill="#ef8a7a" stroke="#ef8a7a" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M44 73 Q47 76 50 73 Q53 76 56 73" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="29" cy="71" rx="6" ry="3.6" fill={BLUSH} />
        <ellipse cx="71" cy="71" rx="6" ry="3.6" fill={BLUSH} />
      </>
    ),
  },
  santa: {
    name: '산타클로스',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M22 40 Q28 12 54 8 Q74 6 82 22 L76 30 Q72 20 62 20 Q72 30 76 40 Z" fill={c} />
        <path d="M30 34 Q36 18 54 14 Q66 12 72 18" {...stitch(c)} />
        <circle cx="79" cy="28" r="8" fill={CREAM} />
        <circle cx="50" cy="54" r="21" fill="#f6d3b8" />
        <g fill={CREAM}>
          <circle cx="29" cy="62" r="12" />
          <circle cx="36" cy="76" r="13" />
          <circle cx="50" cy="83" r="13" />
          <circle cx="64" cy="76" r="13" />
          <circle cx="71" cy="62" r="12" />
          <ellipse cx="50" cy="72" rx="16" ry="12" />
        </g>
        <path d="M30 66 Q34 78 50 79 Q66 78 70 66" {...stitch(CREAM)} />
        <ellipse cx="42" cy="64" rx="9" ry="5" transform="rotate(12 42 64)" fill={CREAM} />
        <ellipse cx="58" cy="64" rx="9" ry="5" transform="rotate(-12 58 64)" fill={CREAM} />
        <ellipse cx="50" cy="61" rx="4.5" ry="3.8" fill="#ef8a7a" />
        <circle cx="42" cy="52" r="2.8" fill={INK} />
        <circle cx="58" cy="52" r="2.8" fill={INK} />
        <ellipse cx="35" cy="58" rx="4.5" ry="2.8" fill={BLUSH} />
        <ellipse cx="65" cy="58" rx="4.5" ry="2.8" fill={BLUSH} />
        <rect x="18" y="34" width="64" height="14" rx="7" fill={CREAM} />
        <rect x="22" y="38" width="56" height="6" rx="3" {...stitch(CREAM)} />
      </>
    ),
  },
  sleigh: {
    name: '썰매 산타',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        {/* Sparkly trail of stitches behind the sleigh */}
        <path d="M2 92 Q14 84 22 82" {...STITCH} stroke="#e9b949" strokeWidth="2" />
        <path d={starPath(8, 76, 4.5, 2)} fill="#e9b949" />
        <path d={starPath(24, 92, 3.5, 1.6)} fill="#e9b949" />
        <g transform="translate(50 54) scale(0.86) translate(-50 -50) rotate(-15 50 55)">
          {/* Reindeer, leaping ahead: front legs reach forward, back legs stretch out behind */}
          <g transform="translate(9 -7)">
          <g stroke="#8f6a50" strokeWidth="4" strokeLinecap="round" fill="none">
            <path d="M83 55 Q88 61 94 62" />
            <path d="M77 55 Q71 61 65 62" />
          </g>
          <ellipse cx="80" cy="50" rx="14" ry="8" fill="#a47e5f" />
          <g stroke="#a47e5f" strokeWidth="4.4" strokeLinecap="round" fill="none">
            <path d="M87 54 Q93 57 99 55" />
            <path d="M73 54 Q67 57 61 55" />
          </g>
          <g fill="#6b4a3a">
            <circle cx="99.5" cy="55" r="2.4" />
            <circle cx="94.5" cy="62" r="2.2" />
            <circle cx="60.5" cy="55" r="2.4" />
            <circle cx="64.5" cy="62" r="2.2" />
          </g>
          <path d="M88 47 L92 37" stroke="#a47e5f" strokeWidth="7" strokeLinecap="round" />
          <g stroke="#6b4a3a" strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M91 30 L88 20 M89 24 L84 21 M94 29 L97 20 M96 24 L100 22" />
          </g>
          <ellipse cx="94" cy="33" rx="7" ry="5.5" fill="#a47e5f" />
          <ellipse cx="99" cy="35" rx="4.5" ry="3.6" fill="#a47e5f" />
          <ellipse cx="88" cy="30" rx="3.6" ry="2" transform="rotate(-30 88 30)" fill="#a47e5f" />
          <circle cx="102.5" cy="34.5" r="2.6" fill="#d9474b" />
          <circle cx="94.5" cy="31.5" r="1.3" fill={INK} />
          <path d="M70 50 Q78 46 90 44" fill="none" stroke="#c8403f" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="85" cy="45" r="1.8" fill="#e9b949" />
          </g>
          {/* Reins from the sleigh */}
          <path d="M40 44 Q62 34 79 43" fill="none" stroke="#e9b949" strokeWidth="1.4" />
          {/* Gift sack and Santa */}
          <ellipse cx="14" cy="44" rx="9" ry="11" fill="#c4a283" />
          <path d="M10 34 Q14 30 18 34" fill="none" stroke="#8b5a3c" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="32" cy="46" rx="11" ry="12" fill={c} />
          <circle cx="34" cy="30" r="7.5" fill="#f6d3b8" />
          <g fill={CREAM}>
            <circle cx="31" cy="35" r="4.5" />
            <circle cx="35" cy="37" r="5" />
            <circle cx="39" cy="34" r="4" />
          </g>
          <circle cx="37" cy="28" r="1.4" fill={INK} />
          <g transform="translate(0 -2.5)">
          <path d="M26.5 26 C27 17 33 12 40 12.5 C45.5 13 48.5 17.5 49.5 23 L45.5 24 C44.5 21 43 19.5 41 19.5 C41.8 21.5 42.2 23.5 42 26 Z" fill={c} />
          <circle cx="49" cy="24" r="3.2" fill={CREAM} />
          <rect x="24.5" y="23" width="20" height="5.5" rx="2.75" fill={CREAM} />
          </g>
          <path d="M38 44 Q44 42 46 38" stroke={c} strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="46.5" cy="38" r="2.6" fill={CREAM} />
          {/* Sleigh: tall back on the left, low curled front */}
          <path d="M6 48 Q4 48 4 52 V62 Q4 72 16 72 H46 Q58 72 60 60 Q60 54 66 54 Q70 54 70 50 Q64 47 58 52 L56 56 H16 V52 Q16 48 12 48 Z" fill="#e9b949" />
          <path d="M8 52 Q8 50 9 50 H11 Q13 50 13 53 V60 H55 Q56 66 46 69 H17 Q8 69 8 62 Z" fill={c} />
          <path d="M12 64 H50" {...stitch(c)} />
          <g stroke="#8b5a3c" strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M16 72 L14 80 M46 72 L48 80" />
            <path d="M2 80 H56 Q66 80 68 72" />
          </g>
        </g>
      </>
    ),
  },
  rudolph: {
    name: '루돌프',
    group: 'christmas',
    color: '#a47e5f',
    draw: (c) => (
      <>
        {/* Keeps the felt filter's box at the full sticker, so the antler tips are not cut. */}
        <rect width="100" height="100" fill="none" />
        {[1, -1].map((m) => (
          <g key={m} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
            <path d="M36 30 Q28 20 30 6 M30 18 Q20 16 15 7 M31 12 Q36 8 38 3" fill="none" stroke="#d8bfa5" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="20" cy="44" rx="13" ry="6.5" transform="rotate(-28 20 44)" fill={c} />
            <ellipse cx="21" cy="44" rx="7" ry="3" transform="rotate(-28 21 44)" fill="#f2c4c0" />
          </g>
        ))}
        <ellipse cx="50" cy="58" rx="27" ry="30" fill={c} />
        <ellipse cx="50" cy="56" rx="21.5" ry="24.5" {...stitch(c)} />
        <ellipse cx="50" cy="74" rx="17" ry="13" fill="#efe3d0" />
        <circle cx="40" cy="53" r="3.2" fill={INK} />
        <circle cx="60" cy="53" r="3.2" fill={INK} />
        <ellipse cx="32" cy="64" rx="5" ry="3" fill={BLUSH} />
        <ellipse cx="68" cy="64" rx="5" ry="3" fill={BLUSH} />
        <circle cx="50" cy="68" r="8.5" fill="#d9474b" />
        <circle cx="47" cy="65" r="2.2" fill="#fff" opacity="0.75" />
        <path d="M45 80 Q50 84 55 80" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  gingerbread: {
    name: '진저브레드',
    group: 'christmas',
    color: '#c4824a',
    draw: (c) => (
      <>
        <g fill={c}>
          <circle cx="50" cy="22" r="15" />
          <rect x="12" y="38" width="76" height="16" rx="8" />
          <rect x="32" y="33" width="36" height="38" rx="12" />
          <rect x="30" y="56" width="16" height="36" rx="8" transform="rotate(14 38 60)" />
          <rect x="54" y="56" width="16" height="36" rx="8" transform="rotate(-14 62 60)" />
        </g>
        <g fill="none" stroke={CREAM} strokeWidth="2.4" strokeLinecap="round">
          <path d="M19 40 Q16 46 19 52" />
          <path d="M81 40 Q84 46 81 52" />
          <path d="M28 84 Q32 88 38 86" />
          <path d="M72 84 Q68 88 62 86" />
          <path d="M44 27 Q50 32 56 27" />
        </g>
        <circle cx="44" cy="19" r="2.6" fill={INK} />
        <circle cx="56" cy="19" r="2.6" fill={INK} />
        <circle cx="50" cy="45" r="3.4" fill="#c8403f" />
        <circle cx="50" cy="57" r="3.4" fill="#2f6b4f" />
      </>
    ),
  },
  wreath: {
    name: '리스',
    group: 'christmas',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <circle cx="50" cy="48" r="31" fill="none" stroke={c} strokeWidth="16" />
        {Array.from({ length: 16 }, (_, i) => {
          const a = (360 / 16) * i
          const r = i % 2 ? 26 : 36
          const x = 50 + r * Math.cos((a * Math.PI) / 180)
          const y = 48 + r * Math.sin((a * Math.PI) / 180)
          return (
            <g key={a} transform={`rotate(${a + 60} ${x} ${y})`}>
              <ellipse cx={x} cy={y} rx="10" ry="5.5" fill={c} />
              {i % 2 === 0 && <ellipse cx={x} cy={y} rx="10" ry="5.5" fill="#000" opacity="0.12" />}
            </g>
          )
        })}
        <circle cx="50" cy="48" r="31" fill="none" {...stitch(c)} />
        {[
          [26, 30],
          [74, 32],
          [30, 66],
          [72, 64],
        ].map(([x, y]) => (
          <g key={`${x}${y}`} fill="#c8403f">
            <circle cx={x} cy={y} r="3.6" />
            <circle cx={x + 5} cy={y + 3} r="3.6" />
            <circle cx={x - 1} cy={y + 6} r="3.6" />
          </g>
        ))}
        <path d="M47 84 L38 98 L44 96 L48 100 L51 86 Z M53 84 L62 98 L56 96 L52 100 L49 86 Z" fill="#c8403f" />
        <ellipse cx="40" cy="80" rx="11" ry="7" transform="rotate(-15 40 80)" fill="#c8403f" />
        <ellipse cx="60" cy="80" rx="11" ry="7" transform="rotate(15 60 80)" fill="#c8403f" />
        <circle cx="50" cy="81" r="5" fill="#a8323a" />
      </>
    ),
  },
  santaHat: {
    name: '산타 모자',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M14 76 C18 42 38 18 62 14 C78 12 88 22 86 38 L80 46 C78 34 72 30 66 32 C62 48 70 62 86 76 Z" fill={c} />
        <path d="M22 70 C26 44 42 25 62 21 C72 19 79 24 80 32" {...stitch(c)} />
        <circle cx="82" cy="48" r="10" fill={CREAM} />
        <rect x="6" y="68" width="88" height="22" rx="10" fill={CREAM} />
        <rect x="11" y="73" width="78" height="12" rx="6" {...stitch(CREAM)} />
      </>
    ),
  },
  mug: {
    name: '머그컵',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M70 52 Q88 52 88 64 Q88 78 70 76" fill="none" stroke={c} strokeWidth="9" strokeLinecap="round" />
        <g fill={CREAM}>
          <circle cx="30" cy="40" r="10" />
          <circle cx="45" cy="34" r="12" />
          <circle cx="60" cy="39" r="10" />
        </g>
        <rect x="16" y="40" width="56" height="52" rx="8" fill={c} />
        <rect x="21" y="45" width="46" height="42" rx="5" {...stitch(c)} />
        <path d={HEART} fill={CREAM} transform="translate(44 66) scale(0.24) translate(-50 -50)" />
        <path d="M34 26 Q30 20 34 14 Q38 8 34 2 M52 22 Q48 16 52 10" fill="none" stroke="#d9cfc2" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
  },
}

// ---- Felt letters and numbers ----
// Capital letters and digits cut from felt in a round, puffy font (DynaPuff, loaded in
// index.html). The glyph is drawn with a thick round stroke of its own colour
// so it comes out plump, and its original outline, now a few units inside the
// edge, becomes the running stitch.
const LETTER_COLORS = ['#c8403f', '#f4b6c2', '#e9b949', '#a9cfea', '#a8dcc5', '#cdb8e8']
const LETTER_FONT = { fontFamily: "'DynaPuff', 'Jua', sans-serif", fontWeight: 700, fontSize: 78 }
// How much the round stroke fattens the glyph; the font is already plump, so a
// light touch keeps the holes in B, R and 0 open.
const LETTER_FATTEN = 7
// DynaPuff's X and Y look like chromosomes, so those two come from a heavy
// round sans that sits well next to it (Nunito Black, only X and Y loaded).
const LETTER_OVERRIDES = {
  X: { font: { fontFamily: "'Nunito', 'Jua', sans-serif", fontWeight: 1000, fontSize: 80 }, fatten: 11 },
  Y: { font: { fontFamily: "'Nunito', 'Jua', sans-serif", fontWeight: 1000, fontSize: 80 }, fatten: 11 },
}

// The font builds letters like A, H, R and X from overlapping strokes, so its
// outline also runs through the inside of the letter. The stitch is masked by
// the letter's own fill, shrunk a little, which hides those inner lines and
// keeps only the stitch along the real edges (outside and around the holes).
function FeltLetter({ ch, c, uid, border }) {
  const fat = LETTER_OVERRIDES[ch]?.fatten ?? LETTER_FATTEN
  const t = { x: 50, y: 53, textAnchor: 'middle', dominantBaseline: 'central', ...(LETTER_OVERRIDES[ch]?.font ?? LETTER_FONT) }
  return (
    <>
      <defs>
        <filter id={`shrink${uid}`} filterUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <feMorphology operator="erode" radius="1.4" />
        </filter>
        <mask id={`edge${uid}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <rect x="-10" y="-10" width="120" height="120" fill="#fff" />
          <text {...t} fill="#000" filter={`url(#shrink${uid})`}>
            {ch}
          </text>
        </mask>
      </defs>
      {/* Keeps the felt filter's box at the full sticker, so the thick edge is not cut. */}
      <rect width="100" height="100" fill="none" />
      {/* Optional thin white felt edge behind the letter. */}
      {border && (
        <text {...t} fill="#fffdf8" stroke="#fffdf8" strokeWidth={fat + 6} strokeLinejoin="round">
          {ch}
        </text>
      )}
      <text {...t} fill={c} stroke={c} strokeWidth={fat} strokeLinejoin="round">
        {ch}
      </text>
      <text {...t} {...STITCH} stroke={stitchOn(c)} strokeWidth="1.5" strokeDasharray="3.5 2.6" mask={`url(#edge${uid})`}>
        {ch}
      </text>
    </>
  )
}

const LETTER_STICKERS = Object.fromEntries(
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map((ch, i) => [
    `letter${ch}`,
    { name: ch, group: 'letters', color: LETTER_COLORS[i % LETTER_COLORS.length], draw: (c, uid, thread, pattern, opts) => <FeltLetter ch={ch} c={c} uid={uid} border={opts?.border} /> },
  ]),
)

export const STICKERS = {
  tree: {
    name: '트리',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <rect x="43" y="84" width="14" height="12" rx="2" fill="#8b5a3c" />
        <path d={TREE} fill={c} />
        <path d={TREE_STITCH} {...STITCH} strokeLinejoin="round" />
        <circle cx="40" cy="48" r="4" fill="#c8403f" />
        <circle cx="62" cy="58" r="4" fill="#e9b949" />
        <circle cx="34" cy="76" r="4" fill="#e9b949" />
        <circle cx="66" cy="78" r="4" fill="#c8403f" />
      </>
    ),
  },
  star: {
    name: '별',
    color: '#e9b949',
    draw: (c) => (
      <>
        <path d={starPath(50, 53, 46, 20)} fill={c} />
        <path d={starPath(50, 53, 36, 15)} {...STITCH} />
      </>
    ),
  },
  snowflake: {
    name: '눈송이',
    color: '#a9cfea',
    draw: (c) => (
      <g fill={c}>
        {[0, 60, 120].map((a) => (
          <rect key={a} x="44" y="5" width="12" height="90" rx="6" transform={`rotate(${a} 50 50)`} />
        ))}
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <g key={`b${a}`} transform={`rotate(${a} 50 50)`}>
            <rect x="37" y="14" width="9" height="20" rx="4.5" transform="rotate(-40 41.5 24)" />
            <rect x="54" y="14" width="9" height="20" rx="4.5" transform="rotate(40 58.5 24)" />
          </g>
        ))}
        <circle cx="50" cy="50" r="12" />
        {[0, 60, 120].map((a) => (
          <line key={`s${a}`} x1="50" y1="11" x2="50" y2="89" transform={`rotate(${a} 50 50)`} {...STITCH} />
        ))}
      </g>
    ),
  },
  stocking: {
    name: '양말',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d={STOCKING} fill={c} />
        <path d={STOCKING_STITCH} {...STITCH} />
        <rect x="27" y="6" width="44" height="18" rx="5" fill="#fffdf8" />
        <rect x="30" y="9" width="38" height="12" rx="3" {...STITCH} stroke="#c9b8a6" />
      </>
    ),
  },
  candy: {
    name: '지팡이 사탕',
    color: '#c8403f',
    // Diagonal stripes, clipped to the cane's rounded stroke.
    draw: (c, uid) => (
      <>
        <defs>
          <pattern id={`stripe${uid}`} patternUnits="userSpaceOnUse" width="11" height="11" patternTransform="rotate(40)">
            <rect width="11" height="11" fill="#fffdf8" />
            <rect width="5" height="11" fill={c} />
          </pattern>
          <mask id={`cane${uid}`}>
            <path d={CANE} fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" />
          </mask>
        </defs>
        <rect width="100" height="100" fill={`url(#stripe${uid})`} mask={`url(#cane${uid})`} />
      </>
    ),
  },
  gift: {
    name: '선물 상자',
    color: '#c8403f',
    draw: (c) => (
      <>
        <rect x="14" y="40" width="72" height="52" rx="5" fill={c} />
        <rect x="10" y="30" width="80" height="16" rx="4" fill={c} />
        <rect x="44" y="30" width="12" height="62" fill="#e9b949" />
        {/* Ribbon sewn down along both edges */}
        <path d="M46.5 33 V89 M53.5 33 V89" {...STITCH} stroke="#fffdf8" />
        <ellipse cx="38" cy="22" rx="13" ry="9" transform="rotate(-20 38 22)" fill="#e9b949" />
        <ellipse cx="62" cy="22" rx="13" ry="9" transform="rotate(20 62 22)" fill="#e9b949" />
        <circle cx="50" cy="27" r="6" fill="#d4a33a" />
      </>
    ),
  },
  bow: {
    name: '리본',
    color: '#c8403f',
    // Puffy felt bow: two loops that swell outward and pinch into the knot,
    // a shaded fold inside each loop, and tails with a V cut.
    draw: (c) => (
      <>
        {[1, -1].map((m) => (
          <g key={`t${m}`} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
            <path d="M44 50 C38 62 30 74 21 88 L30 87 L34 96 C44 82 50 68 53 54 Z" fill={c} />
            <path d="M44 50 C38 62 30 74 21 88 L30 87 L34 96 C44 82 50 68 53 54 Z" fill="#000" opacity="0.06" />
          </g>
        ))}
        {[1, -1].map((m) => (
          <g key={`l${m}`} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
            <path d="M48 41 C42 26 27 13 14 16 C3 19 1 34 5 46 C9 59 26 61 37 56 C43 53 46 49 48 45 Z" fill={c} />
            <path d="M47 42 C42 35 33 31 26 34 C29 42 38 46 47 45 Z" fill="#000" opacity="0.1" />
            <path d="M42 35 C37 26 26 20 16 22 C8 25 7 36 10 45 C13 53 24 56 33 53" {...stitch(c)} />
          </g>
        ))}
        <rect x="40" y="33" width="20" height="24" rx="8" fill={c} />
        <path d="M45 38 Q49 45 45 52 M55 38 Q51 45 55 52" fill="none" stroke="#000" strokeOpacity="0.13" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  button: {
    name: '단추',
    color: '#ef8a7a',
    // Plastic sewing button shaded by real lighting. BUTTON_HEIGHT is a radial
    // height profile (short rise at the edge, rounded rim, a crisp step down to a
    // flat dish); the filter lights it from the top left and tints it with the
    // chosen colour, then blends back toward the flat colour so it stays soft.
    // The holes are cut right through, each with a shaded inner wall, and the
    // button casts its own contact + soft shadow (shown through the holes too).
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => {
      const patterned = Boolean(pattern && pattern !== 'none')
      const fill = patterned ? `url(#pat${uid})` : c
      const resin = pattern === 'gingham'
      const glow = glowTone(c)
      const gloss = glowTone(c, 0.8, 0.96)
      const wallGlow = glowTone(c, 0.65, 0.93)
      const holes = BUTTON_HOLES.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={HOLE_R} />)
      return (
        <>
          <defs>
            {patterned && <ButtonPattern id={`pat${uid}`} kind={pattern} c={c} />}
            {resin && <PatternSoften uid={uid} />}
            <mask id={`holes${uid}`}>
              <rect width="100" height="100" fill="#fff" />
              <g fill="#000">{holes}</g>
            </mask>
            {/* Inner wall: the part of each hole not covered by the hole shifted down-right. */}
            <mask id={`wall${uid}`}>
              {BUTTON_HOLES.map(([x, y]) => (
                <g key={`${x}${y}`}>
                  <circle cx={x} cy={y} r={HOLE_R} fill="#fff" />
                  <circle cx={x + 1.6} cy={y + 1.6} r={HOLE_R} fill="#000" />
                </g>
              ))}
            </mask>
            <radialGradient id={`height${uid}`} gradientUnits="userSpaceOnUse" cx="50" cy="50" r="44">
              {BUTTON_HEIGHT.map(([r, h]) => (
                <stop key={r} offset={r / 44} stopColor={`rgb(${h},${h},${h})`} />
              ))}
            </radialGradient>
            <radialGradient id={`hlGrad${uid}`} gradientUnits="userSpaceOnUse" cx="18" cy="28" r="36">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.55" stopColor="#fff" stopOpacity="0.6" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id={`hlFade${uid}`}>
              <rect width="100" height="100" fill={`url(#hlGrad${uid})`} />
            </mask>
            <radialGradient id={`wlGrad${uid}`} gradientUnits="userSpaceOnUse" cx="73" cy="73" r="24">
              <stop offset="0" stopColor="#fff" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.8" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </radialGradient>
            <mask id={`wlFade${uid}`}>
              <rect width="100" height="100" fill={`url(#wlGrad${uid})`} />
            </mask>
            <filter id={`hlCrisp${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="0.3" />
            </filter>
            <filter id={`hlThin${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="0.7" />
            </filter>
            <filter id={`contact${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="0.7" />
            </filter>
            <filter id={`soft${uid}`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <filter id={`plastic${uid}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.333 0.333 0.333 0 0"
                result="heightRaw"
              />
              <feGaussianBlur in="heightRaw" stdDeviation="0.5" result="height" />
              <feDiffuseLighting in="height" surfaceScale="6" diffuseConstant="1" lightingColor="#fff" result="diffuse">
                <feDistantLight azimuth="225" elevation="60" />
              </feDiffuseLighting>
              {patterned ? (
                <feComposite in="diffuse" in2="diffuse" operator="arithmetic" k2={resin ? 0.32 : 0.4} k4={resin ? 0.68 : 0.6} result="soft" />
              ) : (
                <>
                  <feFlood floodColor={c} />
                  <feComposite in2="SourceAlpha" operator="in" result="base" />
                  <feBlend in="diffuse" in2="base" mode="multiply" result="lit" />
                  <feComposite in="lit" in2="base" operator="arithmetic" k2="0.4" k3="0.6" result="soft" />
                </>
              )}
              <feComposite in="soft" in2="SourceAlpha" operator="in" />
            </filter>
          </defs>
          <g mask={`url(#holes${uid})`}>
            <circle cx="52.2" cy="53.6" r="44" fill="#000" opacity="0.2" filter={`url(#soft${uid})`} />
            <circle cx="50.6" cy="51" r="44" fill="#000" opacity="0.35" filter={`url(#contact${uid})`} />
          </g>
          {patterned && (
            <g mask={`url(#holes${uid})`}>
              <circle cx="50" cy="50" r="44" fill={fill} filter={resin ? `url(#patSoft${uid})` : undefined} />
            </g>
          )}
          <g filter={`url(#plastic${uid})`} style={patterned ? { mixBlendMode: 'multiply' } : undefined}>
            <circle cx="50" cy="50" r="44" fill={`url(#height${uid})`} mask={`url(#holes${uid})`} />
          </g>
          {/* Hand-placed warm highlight on the lit rim (upper left), fading at
              both ends, plus a faint bounce on the dish's lower-right lip. */}
          <g mask={`url(#hlFade${uid})`} fill="none" stroke={glow} strokeLinecap="round">
            <path d={RIM_ARC} strokeWidth="2" opacity="0.7" filter={`url(#hlCrisp${uid})`} />
            {/* Crisp glossy core: a short, sharper streak of near-white in the same hue. */}
            <path d={GLOSS_ARC} stroke={gloss} strokeWidth="1.6" opacity="0.9" filter={`url(#hlCrisp${uid})`} />
          </g>
          {/* Lower-right inner wall of the rim faces the light: a thin, crisp band
              where it meets the dish, fading at both ends. */}
          <path
            d={WALL_ARC}
            fill="none"
            stroke={wallGlow}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.9"
            mask={`url(#wlFade${uid})`}
            filter={`url(#hlCrisp${uid})`}
          />
          <g mask={`url(#wall${uid})`}>
            <rect width="100" height="100" fill={fill} />
            <rect width="100" height="100" fill="#000" opacity="0.28" />
          </g>
          {BUTTON_HOLES.map(([x, y]) => (
            <path
              key={`lip${x}${y}`}
              d={`M${x + HOLE_R} ${y} A${HOLE_R} ${HOLE_R} 0 0 1 ${x} ${y + HOLE_R}`}
              fill="none"
              stroke={glow}
              strokeOpacity="0.5"
              strokeWidth="0.9"
            />
          ))}
          {resin && (
            <g mask={`url(#holes${uid})`}>
              <ResinCoat
                uid={uid}
                outer={(f) => <circle cx="50" cy="50" r="44" fill={f} />}
                dish={(f) => <circle cx="50" cy="50" r="31.5" fill={f} />}
              />
            </g>
          )}
          <Thread color={thread} uid={uid} />
        </>
      )
    },
  },
  btnHeart: {
    name: BUTTON_SHAPES.btnHeart.name,
    color: BUTTON_SHAPES.btnHeart.color,
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnHeart} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnFlower: {
    name: BUTTON_SHAPES.btnFlower.name,
    color: BUTTON_SHAPES.btnFlower.color,
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnFlower} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnStar: {
    name: BUTTON_SHAPES.btnStar.name,
    color: BUTTON_SHAPES.btnStar.color,
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnStar} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnSquare: {
    name: BUTTON_SHAPES.btnSquare.name,
    color: BUTTON_SHAPES.btnSquare.color,
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnSquare} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnBear: {
    name: BUTTON_SHAPES.btnBear.name,
    color: BUTTON_SHAPES.btnBear.color,
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnBear} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnClover: {
    name: BUTTON_SHAPES.btnClover.name,
    color: BUTTON_SHAPES.btnClover.color,
    felt: false,
    ownShadow: true,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnClover} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  heart: {
    name: '하트',
    color: '#f4b6c2',
    draw: (c) => (
      <>
        <path d={HEART} fill={c} />
        <path d={HEART_STITCH} {...STITCH} />
      </>
    ),
  },
  mitten: {
    name: '벙어리장갑',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <path d={MITTEN} fill={c} />
        <path d={MITTEN_STITCH} {...STITCH} />
        <rect x="25" y="78" width="52" height="18" rx="5" fill="#fffdf8" />
        <rect x="28" y="81" width="46" height="12" rx="3" {...STITCH} stroke="#c9b8a6" />
      </>
    ),
  },
  bell: {
    name: '종',
    color: '#e9b949',
    draw: (c) => (
      <>
        <circle cx="50" cy="84" r="8" fill="#c8403f" />
        <path d={BELL} fill={c} />
        <path d={BELL_STITCH} {...STITCH} />
      </>
    ),
  },
  ornament: {
    name: '오너먼트',
    color: '#2c3e66',
    draw: (c) => (
      <>
        <rect x="41" y="10" width="18" height="12" rx="2" fill="#e9b949" />
        <circle cx="50" cy="58" r="37" fill={c} />
        <circle cx="50" cy="58" r="29" {...STITCH} />
        <path d="M17 58 L27 50 L37 58 L47 50 L57 58 L67 50 L77 58 L84 53" fill="none" stroke="#fffdf8" strokeWidth="4" strokeLinejoin="round" />
      </>
    ),
  },
  snowman: {
    name: '눈사람',
    color: '#c8403f',
    draw: (c) => (
      <>
        <circle cx="50" cy="70" r="26" fill="#fffdf8" />
        <circle cx="50" cy="34" r="19" fill="#fffdf8" />
        <circle cx="50" cy="70" r="20" {...STITCH} stroke="#c9b8a6" />
        <rect x="28" y="48" width="44" height="10" rx="5" fill={c} />
        <rect x="56" y="52" width="10" height="22" rx="4" fill={c} />
        <path d="M34 20 H66 L62 6 H38 Z" fill="#3b2f2a" />
        <circle cx="43" cy="32" r="2.5" fill="#3b2f2a" />
        <circle cx="57" cy="32" r="2.5" fill="#3b2f2a" />
        <path d="M50 37 L60 40 L50 41 Z" fill="#f08a3c" />
        <circle cx="50" cy="66" r="2.5" fill="#3b2f2a" />
        <circle cx="50" cy="78" r="2.5" fill="#3b2f2a" />
      </>
    ),
  },
  holly: {
    name: '호랑가시',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <path d={LEAF} fill={c} />
        <path d={LEAF} transform="translate(100 0) scale(-1 1)" fill={c} />
        <path d="M48 50 Q32 38 16 38" {...STITCH} />
        <path d="M52 50 Q68 38 84 38" {...STITCH} />
        <circle cx="44" cy="58" r="8" fill="#c8403f" />
        <circle cx="56" cy="58" r="8" fill="#c8403f" />
        <circle cx="50" cy="48" r="8" fill="#c8403f" />
      </>
    ),
  },
  ...EXTRA_STICKERS,
  ...LETTER_STICKERS,
}

export const STICKER_KEYS = Object.keys(STICKERS)

// Sections of the sticker panel. Stickers without a group are the original
// Christmas set, or buttons when they are not felt.
export const STICKER_GROUPS = [
  { key: 'christmas', name: '크리스마스' },
  { key: 'daily', name: '과일·디저트' },
  { key: 'nature', name: '자연' },
  { key: 'deco', name: '소품' },
  { key: 'friends', name: '동물' },
  { key: 'letters', name: '글자' },
  { key: 'button', name: '단추' },
]
export const stickerGroup = (kind) => STICKERS[kind].group ?? (STICKERS[kind].felt === false ? 'button' : 'christmas')

export default function Sticker({ kind, color, thread, pattern, border }) {
  // Unique suffix for gradient/pattern ids, since many stickers share a page.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const def = STICKERS[kind]
  if (!def) return null
  const body = def.draw(color ?? def.color, uid, thread ?? def.thread, pattern, { border })
  return (
    <svg className={def.ownShadow ? 'sticker sticker--own-shadow' : 'sticker'} viewBox="0 0 100 100" aria-label={def.name}>
      {def.felt === false ? body : <g filter="url(#felt)">{body}</g>}
    </svg>
  )
}
