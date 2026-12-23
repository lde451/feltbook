import { memo, useId } from 'react'

// Stickers. Each draws in a 100×100 box; `color` is the main colour the
// user picks. The felt stickers live in feltStickers.jsx; this file adds the
// plastic sewing buttons and the felt letters.
import { CHRISTMAS_A, CHRISTMAS_B, EXTRA_STICKERS, STITCH_STICKERS, HEART, Run, flossFor, starPath } from './feltStickers.jsx'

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

// ---- Felt letters and numbers ----
// Capital letters and digits cut from felt in a round, chunky font (Coiny, loaded in
// index.html). The glyph is drawn with a thick round stroke of its own colour
// so it comes out plump, and its original outline, now a few units inside the
// edge, becomes the running stitch.
const LETTER_COLORS = ['#c8403f', '#f4b6c2', '#e9b949', '#a9cfea', '#a8dcc5', '#cdb8e8']
const LETTER_FONT = { fontFamily: "'Coiny', 'Jua', sans-serif", fontWeight: 400, fontSize: 80 }
// How much the round stroke fattens the glyph.
const LETTER_FATTEN = 9
// Coiny's V has a round bottom and reads as U, so V is drawn by hand instead:
// plump arms with round tops, bulging out toward a soft point, sized to Coiny's caps.
const LETTER_PATHS = {
  V: 'M21.8 40.1 C21.8 32.6 35 31.7 37.8 39.2 C41.5 50.5 45.3 61.7 50 69.3 C54.7 61.7 58.5 50.5 62.2 39.2 C65 31.7 78.2 32.6 78.2 40.1 C78.2 57 66.9 76.8 57.5 86.2 C53.8 89.9 46.2 89.9 42.5 86.2 C33.1 76.8 21.8 57 21.8 40.1 Z',
}

// The font builds letters like A, H, R and X from overlapping strokes, so its
// outline also runs through the inside of the letter. The stitch is masked by
// the letter's own fill, shrunk a little, which hides those inner lines and
// keeps only the stitch along the real edges (outside and around the holes).
function FeltLetter({ ch, c, uid, border }) {
  const t = { x: 50, y: 49, textAnchor: 'middle', dominantBaseline: 'central', ...LETTER_FONT }
  const glyph = (props) => (LETTER_PATHS[ch] ? <path d={LETTER_PATHS[ch]} {...props} /> : <text {...t} {...props}>{ch}</text>)
  return (
    <>
      <defs>
        <filter id={`shrink${uid}`} filterUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <feMorphology operator="erode" radius="1.4" />
        </filter>
        <mask id={`edge${uid}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <rect x="-10" y="-10" width="120" height="120" fill="#fff" />
          {glyph({ fill: '#000', filter: `url(#shrink${uid})` })}
        </mask>
      </defs>
      {/* Keeps the felt filter's box at the full sticker, so the thick edge is not cut. */}
      <rect width="100" height="100" fill="none" />
      {/* Optional thin white felt edge behind the letter. */}
      {border && glyph({ fill: '#fffdf8', stroke: '#fffdf8', strokeWidth: LETTER_FATTEN + 10, strokeLinejoin: 'round' })}
      {glyph({ fill: c, stroke: c, strokeWidth: LETTER_FATTEN, strokeLinejoin: 'round' })}
      <Run c={flossFor(c)} w={1.4} dash="1.9 7.1" mask={`url(#edge${uid})`}>
        {glyph({})}
      </Run>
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
  ...CHRISTMAS_A,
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
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnHeart} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnFlower: {
    name: BUTTON_SHAPES.btnFlower.name,
    color: BUTTON_SHAPES.btnFlower.color,
    felt: false,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnFlower} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnStar: {
    name: BUTTON_SHAPES.btnStar.name,
    color: BUTTON_SHAPES.btnStar.color,
    felt: false,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnStar} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnSquare: {
    name: BUTTON_SHAPES.btnSquare.name,
    color: BUTTON_SHAPES.btnSquare.color,
    felt: false,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnSquare} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnBear: {
    name: BUTTON_SHAPES.btnBear.name,
    color: BUTTON_SHAPES.btnBear.color,
    felt: false,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnBear} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  btnClover: {
    name: BUTTON_SHAPES.btnClover.name,
    color: BUTTON_SHAPES.btnClover.color,
    felt: false,
    thread: '#fffdf8',
    draw: (c, uid, thread, pattern) => <ShapedButton def={BUTTON_SHAPES.btnClover} c={c} uid={uid} thread={thread} pattern={pattern} />,
  },
  ...CHRISTMAS_B,
  ...EXTRA_STICKERS,
  ...STITCH_STICKERS,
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
  { key: 'stitch', name: '스티치' },
  { key: 'letters', name: '글자' },
  { key: 'button', name: '단추' },
]
export const stickerGroup = (kind) => STICKERS[kind].group ?? (STICKERS[kind].felt === false ? 'button' : 'christmas')
// Christmas stickers always keep their own colours (they're drawn from photos).
export const fixedColor = (kind) => !!STICKERS[kind] && (stickerGroup(kind) === 'christmas' || !!STICKERS[kind].photo)

export default memo(function Sticker({ kind, color, thread, pattern, border, rot }) {
  // Unique suffix for gradient/pattern ids, since many stickers share a page.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const def = STICKERS[kind]
  if (!def) return null
  const body = def.draw((fixedColor(kind) ? null : color) ?? def.color, uid, thread ?? def.thread, pattern, { border, rot })
  return (
    // Buttons and felt stickers both draw their own two-layer shadow.
    <svg className={`sticker${def.photo ? '' : ' sticker--filtered'}`} viewBox="0 0 100 100" aria-label={def.name}>
      {def.felt === false ? body : <g filter="url(#feltSticker)">{body}</g>}
    </svg>
  )
})
