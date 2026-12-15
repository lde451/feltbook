// Felt-art stickers, drawn like a felt quiet book: flat, rounded sheets of
// wool felt, layered one on another and sewn with thick embroidery
// floss (whip stitches over the edge, running stitches, French knots and
// star stitches), bead eyes and soft wool blush.
// Every sticker draws in a 100×100 box; `c` is the main felt colour the
// user picks. The filters used here live in FeltDefs.jsx.

import { stitchPath } from './stitchPath.js'

// ---- Colours ----
export const CREAM = '#f8f1e3'
export const FLOSS = '#f7efdf'
export const INK = '#2b211d'
const SKIN = '#f3d3b6'
const LEAF_GREEN = '#5f8f4e'
const LIGHT_LEAF = '#8fb062'
const STEM_BROWN = '#7b5038'
const DARK_BROWN = '#5e3d2b'
const GOLD = '#e2b34a'
const BERRY_RED = '#c43b3a'
const ROSE = '#f2b3bf'
const SKY = '#a9cfea'
const MINT = '#a8d8c0'

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let h = 0
  if (d) {
    if (max === r) h = ((g - b) / d) % 6
    else if (max === g) h = (b - r) / d + 2
    else h = (r - g) / d + 4
    h *= 60
    if (h < 0) h += 360
  }
  return [h, s, l]
}

const luma = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)
}

// A deeper, softer thread of the same colour (for pale felt).
export function tone(hex, k = 0.66) {
  const [h, s, l] = hexToHsl(hex)
  const hue = (h - 8 + 360) % 360
  return `hsl(${hue.toFixed(0)} ${(Math.min(s, 0.8) * 0.85 * 100).toFixed(0)}% ${(l * k * 100).toFixed(0)}%)`
}

// Ivory floss on all coloured felt; only on cream or white felt, where it
// would vanish, a deeper tone of the felt itself.
export const flossFor = (hex) => (luma(hex) > 225 ? tone(hex) : FLOSS)

// ---- Sewing kit ----

// A filled shape fattened with a round stroke of its own colour, so corners
// come out soft like cut felt. Returns a shape function for <Edge>.
const fat = (d, w = 5, rule) => {
  const shape = (p) => (
    <g strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" stroke={p.fill} fillRule={rule} {...p}>
      <path d={d} />
    </g>
  )
  shape.grow = w / 2
  shape.d = d
  return shape
}

// A plain filled outline as a shape function for <Edge>.
const outline = (d) => {
  const shape = (p) => <path d={d} {...p} />
  shape.d = d
  return shape
}
const ellPath = (cx, cy, rx, ry, rot = 0) => {
  const a = (rot * Math.PI) / 180
  const px = (k) => (cx + k * rx * Math.cos(a)).toFixed(2)
  const py = (k) => (cy + k * rx * Math.sin(a)).toFixed(2)
  return `M${px(1)} ${py(1)} A${rx} ${ry} ${rot} 1 1 ${px(-1)} ${py(-1)} A${rx} ${ry} ${rot} 1 1 ${px(1)} ${py(1)} Z`
}
const rectPath = (x, y, w, h, r) =>
  `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`

// Paints a shape function as a felt piece.
const fill = (shape, c) => shape({ fill: c })

// Ivory stitches all the way round a piece, like the photo references.
// By default: short chunky stitches across the edge, each starting just
// inside it (a whip stitch). With `run`: a running stitch, short dashes
// along the edge a little in from it (`small` for little pieces such as
// cheeks and noses). Shapes that know their outline path (fat(), outline())
// get stitches placed one by one with even length and spacing; other shapes
// fall back to a dashed stroke masked to a band inside the edge.
const STITCH = {
  normal: { inset: 1.2, len: 2.6, pitch: 5.6, w: 1.45 },
  wide: { inset: 1.4, len: 3.4, pitch: 6, w: 1.6 },
  run: { inset: 3, len: 1.7, pitch: 6.4, w: 1.4, along: true },
  small: { inset: 1.8, len: 0.9, pitch: 3.6, w: 1, along: true },
}
const BANDS = {
  normal: ['feltBand', 4.3, 1.5, 4],
  wide: ['feltBandWide', 5.2, 1.8, 4.4],
  run: ['feltBandRun', 3.6, 2.6, 2.5],
  small: ['feltBandSmall', 2.4, 1.9, 1.8],
}
export function Edge({ id, shape, c = FLOSS, wide = false, run = false, small = false, gap }) {
  const size = small ? 'small' : run ? 'run' : wide ? 'wide' : 'normal'
  if (shape.d) {
    const st = STITCH[size]
    const d = stitchPath(shape.d, {
      inset: st.inset - (shape.grow ?? 0),
      len: st.len,
      pitch: gap ? st.len + gap : st.pitch,
      across: !st.along,
      smooth: Math.max(1.2, shape.grow ?? 0),
    })
    return <path d={d} fill="none" stroke={c} strokeWidth={st.w} strokeLinecap="round" filter="url(#floss)" />
  }
  const [band, inner, len, g0] = BANDS[size]
  // The band lies within inner + 0.6 of the path; no wider, or stitches
  // from one side reach across into the band of a nearby edge.
  const sw = 2 * (inner + 0.6)
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-14" y="-14" width="130" height="130">
        <g filter={`url(#${band})`}>{shape({ fill: '#fff' })}</g>
      </mask>
      <g filter="url(#flossEdge)">
        <g mask={`url(#${id})`}>{shape({ fill: 'none', stroke: c, strokeWidth: sw, strokeLinecap: 'butt', strokeDasharray: `${len} ${gap ?? g0}` })}</g>
      </g>
    </>
  )
}

// Running stitch of embroidery floss along a path (or along child shapes):
// flat thread colour lying on the felt with its own small shadow.
// `dash` is "stitch gap".
export function Run({ d, c = FLOSS, w = 1.5, dash = '2.6 3', children, ...rest }) {
  return (
    <g fill="none" stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" filter="url(#floss)" {...rest}>
      {d ? <path d={d} /> : children}
    </g>
  )
}

// Solid floss line (back stitch, mouths, icing).
const Line = ({ d, c = INK, w = 1.9 }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter="url(#floss)" />
)

// Crosses of floss (an X of two straight stitches).
function Crosses({ pts, c = FLOSS, r = 2.4, w = 1.4 }) {
  const d = pts.map(([x, y]) => `M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}`).join(' ')
  return <Line d={d} c={c} w={w} />
}

// Little balls of coiled yarn, as sewn-on ornaments.
function Yarn({ pts, r = 2.8 }) {
  return (
    <g filter="url(#feltPiece)">
      {pts.map(([x, y, col]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={r} fill={col} />
          <path
            d={`M${x} ${y} m-0.4 0 a0.6 0.6 0 1 1 1.2 0 a1.3 1.3 0 1 1 -2.6 0 a1.9 1.9 0 1 1 3.8 0`}
            fill="none"
            stroke="#000"
            strokeOpacity="0.16"
            strokeWidth="0.45"
          />
        </g>
      ))}
    </g>
  )
}

// Black bead eyes with a tiny glint.
export function Eyes({ pts, r = 2.6 }) {
  return (
    <g filter="url(#floss)">
      {pts.map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={r} fill={INK} />
          <circle cx={x - r * 0.35} cy={y - r * 0.38} r={r * 0.32} fill="#fff" opacity="0.85" />
        </g>
      ))}
    </g>
  )
}

// A felt piece sewn on top: shaded edge and a small shadow underneath.
const Piece = ({ children }) => <g filter="url(#feltPiece)">{children}</g>

// A felt piece of colour c sewn on top, with its own stitches round it
// (see Edge: run / small / wide). `base` is the bottom piece: no extra shadow.
function Sewn({ shape, c, th = flossFor(c), base = false, ...stitch }) {
  return (
    <>
      {base ? fill(shape, c) : <Piece>{fill(shape, c)}</Piece>}
      <Edge shape={shape} c={th} {...stitch} />
    </>
  )
}

// Pink felt cheeks, each sewn on with a tiny running stitch.
function Cheeks({ pts, r = 4.6 }) {
  return pts.map(([x, y]) => <Sewn key={`${x}${y}`} shape={circ(x, y, r)} c="#ec9aa0" th={FLOSS} small />)
}

// ---- Geometry ----
export function starPath(cx, cy, R, r, n = 5) {
  const pts = []
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R
    const a = (Math.PI / n) * i - Math.PI / 2
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')} Z`
}

// Closed ring of round bumps (scalloped edge), clockwise.
// `large` draws each bump as more than a half circle, for round lobes.
function scallop(cx, cy, R, n, rb, start = -90, large = false) {
  const p = (i) => {
    const a = ((start + (360 / n) * i) * Math.PI) / 180
    return `${(cx + R * Math.cos(a)).toFixed(2)} ${(cy + R * Math.sin(a)).toFixed(2)}`
  }
  let d = `M${p(0)}`
  for (let i = 1; i <= n; i++) d += ` A${rb} ${rb} 0 ${large ? 1 : 0} 1 ${p(i)}`
  return `${d} Z`
}

const circlePath = (cx, cy, r) => `M${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} Z`
const circ = (cx, cy, r) => outline(circlePath(cx, cy, r))
const ell = (cx, cy, rx, ry, rot = 0) => outline(ellPath(cx, cy, rx, ry, rot))
const rrect = (x, y, w, h, r) => outline(rectPath(x, y, w, h, r))

export const HEART = 'M50 88 C20 66 8 50 8 32 C8 18 18 10 30 10 C40 10 46 16 50 24 C54 16 60 10 70 10 C82 10 92 18 92 32 C92 50 80 66 50 88 Z'

// Three-tier tree (grown by fat(_, 7) into soft, rounded corners).
const TREE = 'M50 10 L66 29 L62 31.5 L73.5 51.5 L67 54 L78.5 78.5 H21.5 L33 54 L26.5 51.5 L38 31.5 L34 29 Z'
const STOCKING = 'M30 20 H66 V50 C66 58 70 62 76 65 L82 68 C94 74 94 90 82 93 C76 95 70 94 62 90 L38 78 C26 72 24 62 28 54 Z'
const MITTEN = 'M28 80 V46 C28 22 38 12 52 12 C66 12 74 24 74 40 V50 C78 44 84 42 88 45 C94 50 92 60 86 66 L74 78 V80 Z'
const BELL =
  'M50 10 C56 10 58 14 57 18 C72 22 78 36 78 54 C78 64 84 70 88 74 C90 77 88 80 84 80 H16 C12 80 10 77 12 74 C16 70 22 64 22 54 C22 36 28 22 43 18 C42 14 44 10 50 10 Z'
// Candy cane outline: a 16-wide cane around the hook centre (47, 36).
const CANE = 'M72 92 V36 A25 25 0 0 0 22 36 V46 A8 8 0 0 0 38 46 V36 A9 9 0 0 1 56 36 V92 A8 8 0 0 0 72 92 Z'
// Holly leaf from its base (0, 0) to its tip (42, 0), with three points a side.
const HOLLY_LEAF =
  'M0 0 C4 -7 9 -12 15 -13 Q17 -7 23 -8 Q26 -14 32 -12 Q32 -5 38 -4 Q42 -4 45 0 Q42 4 38 4 Q32 5 32 12 Q26 14 23 8 Q17 7 15 13 C9 12 4 7 0 0 Z'
const BERRY = 'M50 93 C34 88 15 70 15 50 C15 36 26 29 38 31 C43 32 47 33 50 33 C53 33 57 32 62 31 C74 29 85 36 85 50 C85 70 66 88 50 93 Z'
const APPLE = 'M50 30 C40 22 18 22 14 44 C10 66 28 92 42 90 C46 89 48 87 50 87 C52 87 54 89 58 90 C72 92 90 66 86 44 C82 22 60 22 50 30 Z'
const SPARKLE = 'M50 8 Q54 46 92 50 Q54 54 50 92 Q46 54 8 50 Q46 46 50 8 Z'
// Crescent: circle (50, 52) r 40 minus circle (66, 40) r 32.
const MOON = 'M50.5 12 A40 40 0 1 0 88.54 62.72 A32 32 0 1 1 50.5 12 Z'
// Egg-shaped reindeer face, a little wider below.
const RUDOLPH_HEAD = 'M50 33 C66 33 77 47 77 64 C77 81 65 92 50 92 C35 92 23 81 23 64 C23 47 34 33 50 33 Z'
// Left ear: a leaf with its point out to the side.
const RUDOLPH_EAR = 'M10 34 C17 31 28 33 34 41 C30 48 20 50 15 45 C12 42 10.5 38 10 34 Z'
// Left antler, a mitten of two round lobes on a stem (mirrored for the right).
const ANTLER = 'M42 41 C40 33 37.5 27 37 19 C37 11 33 6.5 29 6.5 C25 6.5 22.5 10 23 15 L23.5 19.5 C21 16 16 15.5 14 18.5 C12 21.5 13.5 25.5 17 27.5 C22 30 27 31 30 34 L34 41 Z'
const GINGERBREAD =
  'M50 7.5 C59.5 7.5 66 14.5 66 22.5 C66 28.5 63 33 59 35.5 C64 36.5 72 36.5 79 37 C84 37.5 87 41 87 45 C87 49.5 83.5 52.5 79 52.5 L68 52 C67.5 58 67 63 68 67 L76 84 C78 89 75 93 70 93 C66 93 63 91 61 88 L52.5 75 C51.5 73.5 48.5 73.5 47.5 75 L39 88 C37 91 34 93 30 93 C25 93 22 89 24 84 L32 67 C33 63 32.5 58 32 52 L21 52.5 C16.5 52.5 13 49.5 13 45 C13 41 16 37.5 21 37 C28 36.5 36 36.5 41 35.5 C37 33 34 28.5 34 22.5 C34 14.5 40.5 7.5 50 7.5 Z'
const SANTA_HAT = 'M24 40 C26 20 40 8 58 8 C72 8 80 17 84 28 C80 32 77 36 76 40 Z'
const BEARD = 'M22 44 C18 64 30 86 50 95 C70 86 82 64 78 44 Z'
const FLOPPY_HAT = 'M12 74 C14 44 34 18 60 14 C76 12 88 22 86 38 L80 46 C78 36 72 32 66 34 C62 50 70 62 84 72 Z'

// Cloud: three round bumps on a flat base.
const CLOUD = 'M24 78 C12 78 9 63 20 59 C18 46 31 39 40 45 C42 31 62 29 66 43 C77 38 89 47 85 59 C94 62 92 78 80 78 Z'
const FROSTING = 'M22 60 C12 60 11 47 22 46 C20 35 32 30 39 35 C41 24 59 24 61 35 C68 30 80 35 78 46 C89 47 88 60 78 60 Z'
const WHIP = 'M24 46 C16 46 16 36 25 34 C26 26 37 23 43 28 C48 22 60 24 61 32 C70 32 72 44 64 46 Z'
// Snowman: head circle (50, 32) r 19 joined to body circle (50, 68) r 26.
const SNOWMAN = 'M36.76 45.63 A19 19 0 1 1 63.24 45.63 A26 26 0 1 1 36.76 45.63 Z'
const BOW_LOOP = 'M48 41 C42 26 27 13 14 16 C3 19 1 34 5 46 C9 59 26 61 37 56 C43 53 46 49 48 45 Z'
const BOW_TAIL = 'M45 50 C40 62 32 74 23 88 L32 87 L36 96 C46 82 51 68 54 54 Z'

// Point on the bunting string (a symmetric quadratic curve, so x is linear in t).
function buntingAt(x) {
  const t = (x - 4) / 92
  return { y: 22 + 48 * t * (1 - t), slope: (Math.atan((48 - 96 * t) / 92) * 180) / Math.PI }
}

// Felt bow: two loops and two tails with a V cut, each its own piece sewn
// with a running stitch, and a knot whip-stitched on top. Centre (cx, cy), scale k.
function FeltBow({ c, cx = 50, cy = 50, k = 1 }) {
  const t = `translate(${cx} ${cy}) scale(${k}) translate(-50 -50)`
  const th = flossFor(c)
  const loop = fat(BOW_LOOP, 2)
  const tail = fat(BOW_TAIL, 2)
  const sides = (render) =>
    [1, -1].map((m) => (
      <g key={m} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
        {render()}
      </g>
    ))
  return (
    <g transform={t}>
      {sides(() => <Sewn shape={tail} c={c} th={th} run />)}
      {sides(() => <Sewn shape={loop} c={c} th={th} run />)}
      <Sewn shape={rrect(39, 33, 22, 25, 9)} c={c} th={th} run />
    </g>
  )
}

// ---- The stickers ----
// All in the grammar of the photo references: flat felt pieces, ivory
// stitches round every piece, yarn-ball and cross-stitch decorations, bead
// eyes and felt cheeks.

// Original Christmas set, first half (before the buttons in the panel).
export const CHRISTMAS_A = {
  tree: {
    name: '트리',
    color: '#30693d',
    // Like the photo: one green piece in three tiers on a brown trunk,
    // yarn-ball ornaments and ivory cross stitches.
    draw: (c) => (
      <>
        <Sewn shape={rrect(40, 76, 20, 18.5, 2.5)} c="#6b4030" />
        <Sewn shape={fat(TREE, 7)} c={c} th={FLOSS} base />
        <Yarn
          pts={[
            [50.4, 19, BERRY_RED],
            [41.8, 41, GOLD],
            [60.6, 46.4, BERRY_RED],
            [35.4, 67, BERRY_RED],
            [70, 74, GOLD],
          ]}
        />
        <Crosses pts={[[54, 29.4], [47, 53.8], [62.9, 66.3]]} />
      </>
    ),
  },
  star: {
    name: '별',
    color: '#e9b949',
    draw: (c) => (
      <>
        <Sewn shape={fat(starPath(50, 54, 43, 21), 8)} c={c} base />
        <Crosses pts={[[50, 55]]} r={3} c={flossFor(c)} />
      </>
    ),
  },
  snowflake: {
    name: '눈송이',
    color: '#a9cfea',
    // A six-pointed felt snowflake with a stitched snowflake inside.
    draw: (c) => {
      const th = flossFor(c)
      return (
        <>
          <Sewn shape={fat(starPath(50, 50, 44, 23, 6), 9)} c={c} base />
          <Line c={th} w="1.4" d={[0, 60, 120, 180, 240, 300].map((a) => {
            const r = (a * Math.PI) / 180
            const x = (k) => (50 + k * Math.sin(r)).toFixed(1)
            const y = (k) => (50 - k * Math.cos(r)).toFixed(1)
            const b = (k, s) => `${(50 + 20 * Math.sin(r) + k * Math.sin(r + s)).toFixed(1)} ${(50 - 20 * Math.cos(r) - k * Math.cos(r + s)).toFixed(1)}`
            return `M${x(8)} ${y(8)} L${x(28)} ${y(28)} M${b(6, 0.8)} L${x(20)} ${y(20)} L${b(6, -0.8)}`
          }).join(' ')} />
          <Yarn pts={[[50, 50, FLOSS]]} r={3.4} />
        </>
      )
    },
  },
  stocking: {
    name: '양말',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Sewn shape={fat(STOCKING, 4)} c={c} base />
        <Crosses pts={[[46, 44], [58, 60], [74, 80]]} />
        <Yarn pts={[[40, 62, GOLD], [62, 78, GOLD]]} />
        <Sewn shape={rrect(23, 7, 50, 20, 9)} c={CREAM} run />
        <Yarn pts={[[48, 17, BERRY_RED]]} r={3} />
      </>
    ),
  },
  candy: {
    name: '지팡이 사탕',
    color: '#c8403f',
    // A felt cane with felt stripes, whip-stitched all round.
    draw: (c, uid) => (
      <>
        <defs>
          <pattern id={`stripe${uid}`} patternUnits="userSpaceOnUse" width="13" height="13" patternTransform="rotate(40)">
            <rect width="13" height="13" fill={CREAM} />
            <rect width="6" height="13" fill={c} />
          </pattern>
        </defs>
        <Sewn shape={fat(CANE, 2)} c={`url(#stripe${uid})`} th={tone(c, 0.75)} base />
      </>
    ),
  },
  gift: {
    name: '선물 상자',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Sewn shape={rrect(14, 42, 72, 50, 6)} c={c} th={FLOSS} base />
        <Sewn shape={rrect(43, 44, 14, 48, 1)} c={GOLD} th={FLOSS} run />
        <Sewn shape={rrect(9, 30, 82, 17, 5)} c={c} th={FLOSS} />
        <Sewn shape={rrect(43, 30, 14, 17, 1)} c={GOLD} th={FLOSS} run />
        <Sewn shape={ell(36, 20, 13, 8.5, -20)} c={GOLD} th={FLOSS} run />
        <Sewn shape={ell(64, 20, 13, 8.5, 20)} c={GOLD} th={FLOSS} run />
        <Yarn pts={[[50, 25, '#d29e35']]} r={5} />
        <Crosses pts={[[27, 66], [73, 66]]} />
      </>
    ),
  },
  bow: {
    name: '리본',
    color: '#c8403f',
    draw: (c) => <FeltBow c={c} />,
  },
}

// Original Christmas set, second half (after the buttons in the panel).
export const CHRISTMAS_B = {
  heart: {
    name: '하트',
    color: '#f4b6c2',
    // A felt heart with a smaller, deeper heart sewn in the middle.
    draw: (c) => {
      const [h, sat, l] = hexToHsl(c)
      const deep = `hsl(${h.toFixed(0)} ${(Math.min(1, sat * 1.1) * 100).toFixed(0)}% ${(l * 0.82 * 100).toFixed(0)}%)`
      const inner = 'M50 67 C38 58 32 51 32 43 C32 37 36 33 41 33 C45 33 48 35 50 39 C52 35 55 33 59 33 C64 33 68 37 68 43 C68 51 62 58 50 67 Z'
      return (
        <>
          <Sewn shape={fat(HEART, 2)} c={c} base />
          <Sewn shape={fat(inner, 2)} c={deep} th={FLOSS} run />
        </>
      )
    },
  },
  mitten: {
    name: '벙어리장갑',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <Sewn shape={fat(MITTEN, 4)} c={c} base />
        <Crosses pts={[[44, 34], [60, 50]]} />
        <Yarn pts={[[58, 30, BERRY_RED], [42, 56, BERRY_RED]]} />
        <Sewn shape={rrect(21, 73, 60, 21, 9)} c={CREAM} run />
      </>
    ),
  },
  bell: {
    name: '종',
    color: '#e9b949',
    draw: (c) => (
      <>
        <Sewn shape={circ(50, 84, 8.5)} c={BERRY_RED} small />
        <Sewn shape={fat(BELL, 3)} c={c} base />
        <Crosses pts={[[40, 46], [60, 46]]} c={flossFor(c)} />
        <Yarn pts={[[50, 34, BERRY_RED], [36, 68, BERRY_RED], [50, 70, BERRY_RED], [64, 68, BERRY_RED]]} />
      </>
    ),
  },
  ornament: {
    name: '오너먼트',
    color: '#2c3e66',
    // Round felt ornament on a gold cap, with a felt star and snowy crosses.
    draw: (c) => (
      <>
        <Sewn shape={rrect(41, 8, 18, 13, 3)} c={GOLD} th={FLOSS} small />
        <Sewn shape={circ(50, 57, 38)} c={c} base wide />
        <Sewn shape={fat(starPath(50, 58, 17, 8), 5)} c={GOLD} th={FLOSS} run />
        <Crosses pts={[[28, 42], [72, 40], [26, 70], [74, 72], [50, 84]]} r={2} w={1.2} />
      </>
    ),
  },
  snowman: {
    name: '눈사람',
    color: '#c8403f',
    // Snowman cut as one piece, with a felt scarf, carrot nose and bead eyes.
    draw: (c) => (
      <>
        <Sewn shape={fat(SNOWMAN, 3)} c={CREAM} base />
        <Eyes pts={[[43, 29], [57, 29]]} r={2.4} />
        <Cheeks pts={[[37, 37], [63, 37]]} r={3.4} />
        <Piece>
          <path d="M50 33 L64 36.5 Q65 38 64 39 L50 40.5 Z" fill="#ec8c3a" stroke="#ec8c3a" strokeWidth="2" strokeLinejoin="round" />
        </Piece>
        <Sewn shape={fat('M56 54 L67 53 L70 76 L61 77 Z', 2)} c={c} run />
        <Sewn shape={fat('M29 47 C40 53 60 53 71 47 L72 55 C60 62 40 62 28 55 Z', 2)} c={c} run />
        <Yarn pts={[[50, 68, c], [50, 80, c]]} />
      </>
    ),
  },
  holly: {
    name: '호랑가시',
    color: '#2f6b4f',
    // Three holly leaves sewn round with a stitched vein, and red berries.
    draw: (c) => {
      const leaves = [
        ['translate(46 50) rotate(200)', c],
        ['translate(54 50) rotate(-20)', c],
        ['translate(50 52) rotate(90) scale(0.95)', LIGHT_LEAF],
      ]
      const leaf = fat(HOLLY_LEAF, 2)
      return (
        <>
          {leaves.map(([t, col], i) => (
            <g key={i} transform={t}>
              <Sewn shape={leaf} c={col} th={FLOSS} run base={i === 0} />
              <Line d="M6 0 H36" c={FLOSS} w="1.2" />
            </g>
          ))}
          <Sewn shape={circ(43, 46, 8)} c={BERRY_RED} th={FLOSS} small />
          <Sewn shape={circ(57, 46, 8)} c={BERRY_RED} th={FLOSS} small />
          <Sewn shape={circ(50, 35, 8)} c={BERRY_RED} th={FLOSS} small />
        </>
      )
    },
  },
}

// Everyday and extra Christmas stickers.
export const EXTRA_STICKERS = {
  strawberry: {
    name: '딸기',
    group: 'daily',
    color: '#d9474b',
    draw: (c) => {
      const seeds = [
        [32, 48], [50, 46], [68, 48], [40, 60], [60, 60], [28, 62], [72, 62], [50, 72], [38, 74], [62, 74], [50, 84],
      ]
      return (
        <>
          <Sewn shape={fat(BERRY, 2)} c={c} th={FLOSS} base />
          <Line d={seeds.map(([x, y]) => `M${x - 0.5} ${y - 1.2} L${x + 0.5} ${y + 1.2}`).join(' ')} c="#fff0b8" w="1.7" />
          <Line d="M50 30 Q51 18 58 10" c="#4f7a3d" w="3.4" />
          <Sewn shape={fat(starPath(50, 33, 20, 8), 3.5)} c={LEAF_GREEN} th={FLOSS} small />
        </>
      )
    },
  },
  cherry: {
    name: '체리',
    group: 'daily',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Line d="M34 58 Q38 34 60 14 M66 54 Q64 34 60 14" c="#6b7d3a" w="3.6" />
        <Sewn shape={ell(74, 16, 14, 7.5, -20)} c={LEAF_GREEN} th={FLOSS} run />
        <Sewn shape={circ(34, 70, 19)} c={c} th={FLOSS} base />
        <Sewn shape={circ(68, 66, 19)} c={c} th={FLOSS} />
      </>
    ),
  },
  apple: {
    name: '사과',
    group: 'daily',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Line d="M50 32 Q49 18 54 9" c={STEM_BROWN} w="4.5" />
        <Sewn shape={ell(67, 18, 13.5, 7, -25)} c={LEAF_GREEN} th={FLOSS} run />
        <Sewn shape={fat(APPLE, 2)} c={c} th={FLOSS} base />
        <Crosses pts={[[62, 56], [40, 70]]} />
      </>
    ),
  },
  cake: {
    name: '케이크',
    group: 'daily',
    color: '#f4b6c2',
    draw: (c) => {
      const icing =
        'M16 52 V46 Q16 37 25 37 H75 Q84 37 84 46 V55 Q80 61 76 55 Q72 49 67 58 Q63 64 58 55 Q54 49 50 57 Q46 63 42 55 Q38 49 33 58 Q29 64 25 55 Q21 49 16 52 Z'
      return (
        <>
          <Sewn shape={rrect(16, 44, 68, 46, 7)} c="#e9c08e" th={FLOSS} base />
          <Sewn shape={rrect(16, 68, 68, 7, 1)} c={CREAM} th={tone(CREAM)} small />
          <Sewn shape={fat(icing, 1.5)} c={c} run />
          <Sewn shape={rrect(46, 16, 8, 22, 2.5)} c={SKY} th={FLOSS} small />
          <Piece>
            <path d="M50 3 Q57 10 50 15 Q43 10 50 3 Z" fill="#f6c35a" stroke="#f6c35a" strokeWidth="1.5" strokeLinejoin="round" />
          </Piece>
          <Yarn pts={[[28, 33, BERRY_RED], [72, 33, BERRY_RED]]} r={4.2} />
        </>
      )
    },
  },
  cupcake: {
    name: '컵케이크',
    group: 'daily',
    color: '#a9cfea',
    draw: (c) => (
      <>
        <Sewn shape={fat('M22 58 H78 L69 92 H31 Z', 4)} c={c} base />
        <Line d="M38 64 L40 86 M50 64 V86 M62 64 L60 86" c={flossFor(c)} w="1.3" />
        <Sewn shape={fat(FROSTING, 3)} c={CREAM} run />
        <Line d="M30 50 L35 52 M44 38 L48 35 M57 48 L60 52 M64 40 L69 39 M40 54 L45 55" c={ROSE} w="1.8" />
        <Line d="M50 22 Q52 14 58 10" c="#5f7d3a" w="2.4" />
        <Yarn pts={[[50, 26, BERRY_RED]]} r={6} />
      </>
    ),
  },
  cloud: {
    name: '구름',
    group: 'nature',
    color: CREAM,
    draw: (c) => (
      <>
        <Sewn shape={fat(CLOUD, 3)} c={c} base />
        <Crosses pts={[[40, 62], [60, 56]]} r={2} c={flossFor(c)} w={1.2} />
      </>
    ),
  },
  rainbow: {
    name: '무지개',
    group: 'nature',
    color: '#f4b6c2',
    draw: (c) => {
      const bands = [
        [44, c],
        [35.5, '#f9c9a4'],
        [27, '#f8e08e'],
        [18.5, SKY],
      ]
      const band = (R) => `M${50 - R} 74 A${R} ${R} 0 0 1 ${50 + R} 74 H${50 + R - 8.5} A${R - 8.5} ${R - 8.5} 0 0 0 ${50 - R + 8.5} 74 Z`
      const cloud = (dx) => (
        <g transform={`translate(${dx} 50) scale(0.38)`}>
          <Sewn shape={fat(CLOUD, 3)} c={CREAM} th={tone(CREAM)} wide />
        </g>
      )
      return (
        <>
          {bands.map(([R, col], i) => (
            <g key={R}>
              {i === 0 ? fill(outline(band(R)), col) : <Piece>{fill(outline(band(R)), col)}</Piece>}
              <Run d={`M${50 - R + 4.2} 74 A${R - 4.2} ${R - 4.2} 0 0 1 ${50 + R - 4.2} 74`} c={FLOSS} w="1.3" dash="1.4 3.8" />
            </g>
          ))}
          {cloud(-3)}
          {cloud(65)}
        </>
      )
    },
  },
  moon: {
    name: '달',
    group: 'nature',
    color: '#f8e08e',
    draw: (c) => (
      <>
        <Sewn shape={fat(MOON, 2)} c={c} base />
        <Line d="M20 54 Q24 58 28 54" c={INK} w="1.8" />
        <Cheeks pts={[[26, 63]]} r={3.6} />
        <Sewn shape={fat(starPath(83, 22, 10, 4.5), 2.5)} c={c} small />
      </>
    ),
  },
  sparkle: {
    name: '반짝이',
    group: 'nature',
    color: '#f8e08e',
    draw: (c) => (
      <>
        <Sewn shape={fat(SPARKLE, 4)} c={c} base />
        <Yarn pts={[[50, 50, FLOSS]]} r={3.2} />
      </>
    ),
  },
  flower: {
    name: '꽃',
    group: 'nature',
    color: '#f4b6c2',
    // One plump piece like a flower-shaped button: five wide, rounded petals
    // joined by shallow notches, and a small deeper-pink centre sewn on.
    draw: (c) => {
      const [h, sat, l] = hexToHsl(c)
      const centre = `hsl(${h.toFixed(0)} ${(Math.min(1, sat * 1.1) * 100).toFixed(0)}% ${(l * 0.82 * 100).toFixed(0)}%)`
      return (
        <>
          <Sewn shape={fat(scallop(50, 52, 22, 5, 15.3, -54, true), 3)} c={c} base />
          <Sewn shape={circ(50, 52, 12.5)} c={centre} th={FLOSS} run />
        </>
      )
    },
  },
  clover: {
    name: '네잎클로버',
    group: 'nature',
    color: '#6a9e5f',
    draw: (c) => {
      const leaf = fat(HEART, 3)
      return (
        <>
          <Line d="M52 56 Q58 76 70 92" c={c} w="5.5" />
          {[45, 135, 225, 315].map((a, i) => (
            <g key={a} transform={`rotate(${a} 50 50) translate(50 50) scale(0.42) translate(-50 -88)`}>
              <Sewn shape={leaf} c={c} th={FLOSS} base={i === 0} wide />
            </g>
          ))}
          <Yarn pts={[[50, 50, FLOSS]]} r={2.6} />
        </>
      )
    },
  },
  mushroom: {
    name: '버섯',
    group: 'nature',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Sewn shape={fat('M37 58 Q33 84 39 92 H61 Q67 84 63 58 Z', 2)} c={CREAM} base run />
        <Sewn shape={fat('M8 60 Q8 16 50 14 Q92 16 92 60 Q92 66 85 66 H15 Q8 66 8 60 Z', 3)} c={c} th={FLOSS} />
        <Piece>
          <g fill={CREAM}>
            <circle cx="30" cy="38" r="7" />
            <circle cx="53" cy="28" r="6" />
            <circle cx="72" cy="42" r="8" />
            <circle cx="48" cy="50" r="5" />
          </g>
        </Piece>
      </>
    ),
  },
  bunting: {
    name: '가랜드',
    group: 'deco',
    color: '#f4b6c2',
    draw: (c) => (
      <>
        <Line d="M4 22 Q50 46 96 22" c="#b08a64" w="2.2" />
        {[
          [18, c],
          [39, '#f8e08e'],
          [61, c],
          [82, SKY],
        ].map(([x, col]) => {
          const { y, slope } = buntingAt(x)
          return (
            <g key={x} transform={`rotate(${slope} ${x} ${y})`}>
              <Sewn shape={fat(`M${x - 11} ${y - 1} H${x + 11} L${x} ${y + 38} Z`, 3)} c={col} th={FLOSS} />
              <Crosses pts={[[x, y + 12]]} r={2} w={1.2} />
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
    draw: (c) => {
      const th = flossFor(c)
      return (
        <>
          <Sewn shape={rrect(8, 22, 84, 58, 6)} c={c} th={th} base />
          <Line d="M14 30 L48 55 Q50 56.5 52 55 L86 30" c={th} w="1.4" />
          <Sewn shape={fat('M50 72 C42 66 38 62 38 57 C38 53 41 51 44 51 C47 51 49 53 50 55 C51 53 53 51 56 51 C59 51 62 53 62 57 C62 62 58 66 50 72 Z', 2)} c="#d9474b" th={FLOSS} small />
        </>
      )
    },
  },
  notes: {
    name: '음표',
    group: 'deco',
    color: '#2c3e66',
    draw: (c) => (
      <>
        <Sewn shape={fat('M34 22 L82 12 V26 L34 36 Z', 2)} c={c} th={FLOSS} base small />
        <path d="M37 26 V74 M79 18 V66" stroke={c} strokeWidth="6" strokeLinecap="round" />
        <Sewn shape={ell(28, 76, 12.5, 9.5, -20)} c={c} th={FLOSS} run />
        <Sewn shape={ell(70, 68, 12.5, 9.5, -20)} c={c} th={FLOSS} run />
        <Crosses pts={[[14, 46], [92, 42]]} r={2.2} c={GOLD} w={1.3} />
      </>
    ),
  },
  bear: {
    name: '곰돌이',
    group: 'friends',
    color: '#c99a6e',
    draw: (c) => (
      <>
        <Sewn shape={circ(22, 28, 14)} c={c} base />
        <Sewn shape={circ(78, 28, 14)} c={c} base />
        <Sewn shape={circ(22, 28, 7)} c="#f2c4c0" th={FLOSS} small />
        <Sewn shape={circ(78, 28, 7)} c="#f2c4c0" th={FLOSS} small />
        <Sewn shape={ell(50, 56, 38, 34)} c={c} />
        <Sewn shape={ell(50, 68, 15, 11)} c="#f2e2cc" th={tone('#f2e2cc')} small />
        <Piece>
          <ellipse cx="50" cy="63" rx="5" ry="3.6" fill={INK} />
        </Piece>
        <Line d="M50 66 V69 M50 69 Q46.5 72.5 44 70 M50 69 Q53.5 72.5 56 70" w="1.5" />
        <Eyes pts={[[35, 52], [65, 52]]} r={2.8} />
        <Cheeks pts={[[26, 64], [74, 64]]} />
      </>
    ),
  },
  bunny: {
    name: '토끼',
    group: 'friends',
    color: CREAM,
    draw: (c) => (
      <>
        <Sewn shape={ell(35, 28, 10.5, 24, -10)} c={c} base />
        <Sewn shape={ell(65, 28, 10.5, 24, 10)} c={c} base />
        <Sewn shape={ell(35, 30, 4.8, 15, -10)} c={ROSE} th={FLOSS} small />
        <Sewn shape={ell(65, 30, 4.8, 15, 10)} c={ROSE} th={FLOSS} small />
        <Sewn shape={ell(50, 64, 36, 30)} c={c} />
        <Eyes pts={[[38, 62], [62, 62]]} r={2.8} />
        <Piece>
          <path d="M46.5 67 H53.5 L50 70.5 Z" fill="#ef8a7a" stroke="#ef8a7a" strokeWidth="2" strokeLinejoin="round" />
        </Piece>
        <Line d="M50 70.5 V73 M44 73 Q47 76 50 73 Q53 76 56 73" w="1.5" />
        <Cheeks pts={[[28, 71], [72, 71]]} />
      </>
    ),
  },
  santa: {
    name: '산타클로스',
    group: 'christmas',
    color: '#c8403f',
    // Santa face: hat with a pompom, fur band, a big beard, moustache,
    // round nose, bead eyes and felt cheeks.
    draw: (c) => (
      <>
        <Sewn shape={fat(SANTA_HAT, 3)} c={c} th={FLOSS} base />
        <Sewn shape={circ(81, 31, 8.5)} c={CREAM} run />
        <Sewn shape={fat(BEARD, 4)} c={CREAM} />
        <Sewn shape={ell(50, 54, 20, 12.5)} c={SKIN} th={FLOSS} small />
        <Eyes pts={[[42, 52], [58, 52]]} r={2.4} />
        <Cheeks pts={[[35, 58], [65, 58]]} r={3.4} />
        <Sewn shape={ell(41, 65, 10, 5.5, 14)} c={CREAM} small />
        <Sewn shape={ell(59, 65, 10, 5.5, -14)} c={CREAM} small />
        <Sewn shape={circ(50, 61, 4.6)} c="#ef9a86" th={FLOSS} small />
        <Sewn shape={rrect(17, 33, 66, 15, 7.5)} c={CREAM} run />
      </>
    ),
  },
  sleigh: {
    name: '썰매 산타',
    group: 'christmas',
    color: '#c8403f',
    // Santa with his sack, riding a felt sleigh on gold runners.
    draw: (c) => (
      <>
        <Line d="M24 78 V87 M60 78 V87 M8 87 H70 Q86 87 88 74" c={GOLD} w="3.2" />
        <Sewn shape={ell(28, 44, 12, 14)} c="#b88d68" th={FLOSS} run />
        <Line d="M23 31 Q28 28 33 31" c={STEM_BROWN} w="2" />
        <Sewn shape={circ(52, 46, 15)} c={c} th={FLOSS} run />
        <Sewn shape={circ(53, 27, 9)} c={SKIN} th={FLOSS} small />
        <Sewn shape={ell(53, 33, 8.5, 6)} c={CREAM} small />
        <Eyes pts={[[50, 25], [56, 25]]} r={1.4} />
        <Sewn shape={fat('M44 22 C44 12 52 8 60 10 C66 12 68 18 69 22 L65 23 C64 19 62 17 60 17 L61 22 Z', 2)} c={c} th={FLOSS} small />
        <Sewn shape={circ(68, 23, 3.4)} c={CREAM} small />
        <Sewn shape={fat('M12 52 Q10 52 10 56 V70 Q10 80 22 80 H64 Q78 80 80 66 Q81 58 88 58 Q93 57 91 52 Q84 49 78 55 L74 60 H24 V56 Q24 52 20 52 Z', 3)} c={c} th={FLOSS} />
        <Yarn pts={[[30, 70, GOLD], [44, 70, GOLD], [58, 70, GOLD]]} r={2.4} />
      </>
    ),
  },
  rudolph: {
    name: '루돌프',
    group: 'christmas',
    color: '#cbb08f',
    // Like the photo: an egg-shaped face over two mitten antlers and leaf
    // ears, a red felt nose and pink felt cheeks, all with running stitches.
    draw: (c) => (
      <>
        {[1, -1].map((m) => (
          <g key={m} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
            <Sewn shape={fat(ANTLER, 3)} c="#5a3826" th={FLOSS} run />
            <Sewn shape={fat(RUDOLPH_EAR, 2)} c={c} th={FLOSS} run />
          </g>
        ))}
        <Sewn shape={fat(RUDOLPH_HEAD, 2)} c={c} th={FLOSS} run />
        <Eyes pts={[[39.6, 58.7], [60.4, 58.7]]} r={2.2} />
        <Cheeks pts={[[33, 69.2], [67, 69.2]]} r={5} />
        <Sewn shape={circ(50, 69, 8)} c="#c62f2f" th={FLOSS} small />
      </>
    ),
  },
  gingerbread: {
    name: '진저브레드',
    group: 'christmas',
    color: '#a65a2a',
    // Like the photo: one ginger piece with ivory edge stitches, zigzag
    // icing on wrists and ankles, a stitched smile and two red buttons.
    draw: (c) => {
      const zig = (x0, y0, x1, y1, n, h) => {
        const len = Math.hypot(x1 - x0, y1 - y0)
        const pts = []
        for (let i = 0; i <= n; i++) {
          const t = i / n
          const k = (i % 2 ? h : -h) / len
          pts.push(`${(x0 + (x1 - x0) * t - (y1 - y0) * k).toFixed(1)} ${(y0 + (y1 - y0) * t + (x1 - x0) * k).toFixed(1)}`)
        }
        return `M${pts.join(' L')}`
      }
      const icing = [zig(25.5, 39.5, 25.5, 51, 5, 1.6), zig(74.5, 39.5, 74.5, 51, 5, 1.6), zig(26, 79.5, 42, 85.5, 6, 1.5), zig(74, 79.5, 58, 85.5, 6, 1.5)].join(' ')
      return (
        <>
          {/* One outline for the whole figure, so the edge stitches run
              cleanly round the armpits and between the legs. */}
          <Sewn shape={fat(GINGERBREAD, 3)} c={c} th={FLOSS} base />
          <Line d={icing} c={FLOSS} w="1.3" />
          <Eyes pts={[[44.5, 21.5], [55.5, 21.5]]} r={1.9} />
          <Line d="M44 26.5 Q50 31.5 56 26.5" c={FLOSS} w="1.3" />
          <Piece>
            <circle cx="50" cy="45" r="3.3" fill={BERRY_RED} />
            <circle cx="50" cy="55" r="3.3" fill={BERRY_RED} />
          </Piece>
          <Crosses pts={[[50, 45], [50, 55]]} r={1.3} w={0.8} />
        </>
      )
    },
  },
  wreath: {
    name: '리스',
    group: 'christmas',
    color: '#2f6b4f',
    // Scalloped felt wreath with yarn-ball berries, cross stitches and a bow.
    draw: (c) => {
      const deco = Array.from({ length: 10 }, (_, i) => {
        const a = ((i * 36 + 18) * Math.PI) / 180
        return [50 + 25 * Math.cos(a), 54 + 25 * Math.sin(a)]
      })
      return (
        <>
          <g fillRule="evenodd">
            <Sewn shape={outline(`${scallop(50, 54, 34, 14, 8.5)} ${circlePath(50, 54, 16)}`)} c={c} th={FLOSS} base />
          </g>
          <Crosses pts={deco.filter((_, i) => i % 2 === 0 && i !== 6)} c={GOLD} r={2.2} w={1.3} />
          <Yarn pts={deco.filter((_, i) => i % 2 === 1).map(([x, y]) => [x, y, BERRY_RED])} r={2.8} />
          <FeltBow c={BERRY_RED} cx={50} cy={22} k={0.42} />
        </>
      )
    },
  },
  santaHat: {
    name: '산타 모자',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Sewn shape={fat(FLOPPY_HAT, 3)} c={c} th={FLOSS} base />
        <Crosses pts={[[38, 52], [56, 32], [32, 64]]} />
        <Sewn shape={circ(82, 48, 11)} c={CREAM} run />
        <Sewn shape={rrect(6, 67, 88, 24, 12)} c={CREAM} run />
      </>
    ),
  },
  mug: {
    name: '머그컵',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        <Line d="M34 26 Q30 20 34 14 Q38 8 34 2 M52 22 Q48 16 52 10" c="#e3d7c7" w="2.4" />
        <Piece>
          <path d="M70 52 Q88 52 88 64 Q88 78 70 76" fill="none" stroke={c} strokeWidth="10" strokeLinecap="round" />
        </Piece>
        <Sewn shape={fat(WHIP, 2)} c={CREAM} />
        <Sewn shape={rrect(16, 40, 56, 52, 9)} c={c} th={FLOSS} base />
        <Sewn shape={fat('M44 77 C34 70 29 65 29 59 C29 55 32 52 36 52 C40 52 42 54 44 57 C46 54 48 52 52 52 C56 52 59 55 59 59 C59 65 54 70 44 77 Z', 2)} c={CREAM} small />
      </>
    ),
  },
}
