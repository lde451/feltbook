// Felt-art stickers, drawn like a felt quiet book: flat, rounded sheets of
// wool felt, layered one on another and sewn with thick embroidery
// floss (whip stitches over the edge, running stitches, French knots and
// star stitches), bead eyes and soft wool blush.
// Every sticker draws in a 100×100 box; `c` is the main felt colour the
// user picks. The filters used here live in FeltDefs.jsx.

import { stitchPath } from './stitchPath.js'
import { PHOTO_STICKERS } from './photoStickers.js'
const byName = (files) => Object.fromEntries(Object.entries(files).map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]))
const GEM = byName(import.meta.glob('../assets/stickers/*.webp', { eager: true, import: 'default' }))
const SHADOWS = byName(import.meta.glob('../assets/stickers/shadows/*.webp', { eager: true, import: 'default' }))

// Stickers that are the Gemini photo itself, background removed (project
// files stickers/handcut/cut4/). They keep their own colours, so the colour
// picker is hidden for them. The short, crisp shadow under the edge is a ready-made picture
// (shadows/<key>.webp): a drop-shadow filter is redone on every repaint, which makes
// moving things on a phone jerky. A sticker without that file falls back to the filter.
const PAD = (52 / 512) * 100 // the shadow picture reaches this far past the sticker box
function GeminiSticker({ src, shadow }) {
  return (
    <>
      {shadow && <image href={shadow} x={-PAD} y={-PAD} width={100 + PAD * 2} height={100 + PAD * 2} />}
      <image href={src} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet"
        style={shadow ? undefined : { filter: 'drop-shadow(0 1.2px 1.2px rgba(60, 40, 20, 0.28))' }} />
    </>
  )
}
// Same shadow for stickers that are often turned: it always falls down the page,
// whatever the sticker's angle. Here shadows/<key>.webp is only the dark outline;
// copies of it are moved down the page (`rot` = the sticker's turn in degrees).
function TurningSticker({ src, shadow, rot }) {
  const a = (rot * Math.PI) / 180
  const copy = (d) => {
    const x = d * 0.35 * Math.cos(a) + d * Math.sin(a)
    const y = d * Math.cos(a) - d * 0.35 * Math.sin(a)
    return <image key={d} href={shadow} x={x - PAD} y={y - PAD} width={100 + PAD * 2} height={100 + PAD * 2} />
  }
  return (
    <>
      <g opacity="0.28">{[0.9, 1.7, 2.5].map(copy)}</g>
      <g opacity="0.26">{copy(1.2)}</g>
      <image href={src} x="0" y="0" width="100" height="100" preserveAspectRatio="xMidYMid meet" />
    </>
  )
}
const gemini = (key) => ({ photo: true, felt: false, draw: () => <GeminiSticker src={GEM[key]} shadow={SHADOWS[key]} /> })
const turning = (key) => ({
  photo: true, felt: false, turns: true,
  draw: (c, uid, thread, pattern, { rot = 0 }) => <TurningSticker src={GEM[key]} shadow={SHADOWS[key]} rot={rot} />,
})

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

// Ivory running stitch all the way round a piece, like the rudolph photo:
// short dashes along the edge a little in from it, with even gaps
// (`small` for little pieces such as cheeks and noses). Shapes that know their outline path (fat(), outline())
// get stitches placed one by one with even length and spacing; other shapes
// fall back to a dashed stroke masked to a band inside the edge.
const STITCH = {
  run: { inset: 3, len: 1.9, pitch: 9, w: 1.4 },
  small: { inset: 1.8, len: 1, pitch: 5, w: 1 },
}
const BANDS = {
  run: ['feltBandRun', 3.6, 2.6, 2.5],
  small: ['feltBandSmall', 2.4, 1.9, 1.8],
}
export function Edge({ id, shape, c = FLOSS, small = false, gap }) {
  const size = small ? 'small' : 'run'
  if (shape.d) {
    const st = STITCH[size]
    const d = stitchPath(shape.d, {
      inset: st.inset - (shape.grow ?? 0),
      len: st.len,
      pitch: gap ? st.len + gap : st.pitch,
      smooth: Math.max(1.2, shape.grow ?? 0),
    })
    // Round thread: a slightly shaded body with a soft sheen along its top.
    return (
      <g fill="none" strokeLinecap="round" filter="url(#floss)">
        <path d={d} stroke={c} strokeWidth={st.w} />
        <path d={d} stroke="#000" strokeOpacity="0.1" strokeWidth={st.w * 0.5} transform="translate(0.18 0.24)" />
        <path d={d} stroke="#fff" strokeOpacity="0.55" strokeWidth={st.w * 0.38} transform="translate(-0.14 -0.18)" />
      </g>
    )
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

// Little felt balls, as sewn-on ornaments.
function Yarn({ pts, r = 2.8 }) {
  return (
    <g filter="url(#feltPiece)">
      {pts.map(([x, y, col]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={col} />
      ))}
    </g>
  )
}

// Black bead eyes with a tiny glint.
export function Eyes({ pts, r = 2.6, glint = true }) {
  return (
    <g filter="url(#floss)">
      {pts.map(([x, y, rr = r]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={rr} fill={INK} />
          {glint && <circle cx={x - rr * 0.35} cy={y - rr * 0.38} r={rr * 0.32} fill="#fff" opacity="0.85" />}
        </g>
      ))}
    </g>
  )
}

// Round ivory thread for a list of straight stitches [x1, y1, x2, y2, width]:
// a body, a faint shade along its lower side and a sheen along its top.
function Threads({ segs, c = FLOSS }) {
  return (
    <g fill="none" strokeLinecap="round" filter="url(#floss)">
      {segs.map(([x1, y1, x2, y2, w], i) => {
        const d = `M${x1} ${y1}L${x2} ${y2}`
        return (
          <g key={i}>
            <path d={d} stroke={c} strokeWidth={w} />
            <path d={d} stroke="#000" strokeOpacity="0.1" strokeWidth={w * 0.5} transform="translate(0.18 0.24)" />
            <path d={d} stroke="#fff" strokeOpacity="0.55" strokeWidth={w * 0.38} transform="translate(-0.14 -0.18)" />
          </g>
        )
      })}
    </g>
  )
}

// A sticker traced from a reference photo (photoStickers.js), in colour c.
// Its thread is the photo's creamier ivory.
const PHOTO_FLOSS = '#f1e6cf'
function PhotoSticker({ data, c }) {
  return (
    <>
      {data.pieces.map(({ d, circle, fill: f, tint }, i) => {
        const col = f === 'main' ? c : f
        // tint: lighten (+) or darken (-) a piece of the user's colour, e.g. the letter's flap
        const shade = tint ? <path d={d} fill={tint > 0 ? '#fff' : '#000'} fillOpacity={Math.abs(tint)} /> : null
        const el = circle ? <circle cx={circle[0]} cy={circle[1]} r={circle[2]} fill={col} /> : <>{<path d={d} fill={col} fillRule="evenodd" />}{shade}</>
        return i === 0 ? <g key={i}>{el}</g> : <Piece key={i}>{el}</Piece>
      })}
      <Threads segs={data.stitches} c={PHOTO_FLOSS} />
      {data.balls.length > 0 && (
        <g filter="url(#feltPiece)">
          {data.balls.map(({ cx, cy, r, fill: f }, i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={f} />
          ))}
        </g>
      )}
      <Threads segs={data.crosses} c={PHOTO_FLOSS} />
      {data.lines.map(({ d, w, c: lc }, i) => (
        <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round" filter="url(#floss)">
          <path d={d} stroke={!lc || lc === 'floss' ? PHOTO_FLOSS : lc} strokeWidth={w} />
          <path d={d} stroke="#fff" strokeOpacity="0.5" strokeWidth={w * 0.38} transform="translate(-0.14 -0.18)" />
        </g>
      ))}
      {data.threads?.length > 0 && (
        <g filter="url(#floss)">
          {data.threads.map(({ d, c: tc }, i) => (
            <path key={i} d={d} fill={tc ?? PHOTO_FLOSS} />
          ))}
        </g>
      )}
      {data.eyes.length > 0 && <Eyes pts={data.eyes.map(([x, y]) => [x, y])} r={data.eyes[0][2]} />}
      {data.dots?.length > 0 && <Eyes pts={data.dots} glint={false} />}
    </>
  )
}

// A felt piece sewn on top: shaded edge and a small shadow underneath.
const Piece = ({ children }) => <g filter="url(#feltPiece)">{children}</g>

// A felt piece of colour c sewn on top, with its own stitches round it
// (see Edge; `small` for little pieces). `base` is the bottom piece: no extra shadow.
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
      {sides(() => <Sewn shape={tail} c={c} th={th} />)}
      {sides(() => <Sewn shape={loop} c={c} th={th} />)}
      <Sewn shape={rrect(39, 33, 22, 25, 9)} c={c} th={th} />
    </g>
  )
}

// ---- The stickers ----
// All in the grammar of the photo references: flat felt pieces, ivory
// stitches round every piece, yarn-ball and cross-stitch decorations, bead
// eyes and felt cheeks.

// The first set, first half (before the buttons in the panel). Stickers
// without a group are Christmas ones.
export const CHRISTMAS_A = {
  tree: {
    name: '트리',
    color: PHOTO_STICKERS.tree.main,
    ...gemini('tree'),
  },
  star: {
    name: '별',
    group: 'shape',
    color: '#eca21c',
    ...gemini('star'),
  },
  starYellow: {
    name: '별',
    group: 'shape',
    color: '#ecd12f',
    ...gemini('starYellow'),
  },
  cometWhite: {
    name: '꼬리별',
    group: 'shape',
    color: '#eef0ea',
    ...turning('cometWhite'),
  },
  cometBlack: {
    name: '꼬리별',
    group: 'shape',
    color: '#1c1c1e',
    ...turning('cometBlack'),
  },
  cometYellow: {
    name: '꼬리별',
    group: 'shape',
    color: '#ecd12f',
    ...turning('cometYellow'),
  },
  chunkyStar: {
    name: '민무늬 별',
    group: 'shape',
    color: '#d01722',
    ...turning('chunkyStar'),
  },
  chunkyStarWhite: {
    name: '민무늬 별',
    group: 'shape',
    color: '#eef0ea',
    ...turning('chunkyStarWhite'),
  },
  chunkyStarBlack: {
    name: '민무늬 별',
    group: 'shape',
    color: '#1c1c1e',
    ...turning('chunkyStarBlack'),
  },
  chunkyStarYellow: {
    name: '민무늬 별',
    group: 'shape',
    color: '#ead13a',
    ...turning('chunkyStarYellow'),
  },
  burstStar: {
    name: '뾰족별',
    group: 'shape',
    color: '#76b42a',
    ...turning('burstStar'),
  },
  burstStarWhite: {
    name: '뾰족별',
    group: 'shape',
    color: '#eef0ea',
    ...turning('burstStarWhite'),
  },
  burstStarBlack: {
    name: '뾰족별',
    group: 'shape',
    color: '#1c1c1e',
    ...turning('burstStarBlack'),
  },
  burstStarPink: {
    name: '뾰족별',
    group: 'shape',
    color: '#de8da6',
    ...turning('burstStarPink'),
  },
  swirl: {
    name: '소용돌이',
    group: 'shape',
    color: '#92c9df',
    ...turning('swirl'),
  },
  swirlWhite: {
    name: '소용돌이',
    group: 'shape',
    color: '#eef0ea',
    ...turning('swirlWhite'),
  },
  swirlBlack: {
    name: '소용돌이',
    group: 'shape',
    color: '#1c1c1e',
    ...turning('swirlBlack'),
  },
  swirlRed: {
    name: '소용돌이',
    group: 'shape',
    color: '#b51922',
    ...turning('swirlRed'),
  },
  snowflake: {
    name: '눈송이',
    color: PHOTO_STICKERS.snowflake.main,
    ...gemini('snowflake'),
  },
  stocking: {
    name: '양말',
    color: PHOTO_STICKERS.stocking.main,
    ...gemini('stocking'),
  },
  candy: {
    name: '지팡이 사탕',
    color: PHOTO_STICKERS.candy.main,
    ...gemini('candy'),
  },
  gift: {
    name: '선물 상자',
    color: PHOTO_STICKERS.gift.main,
    ...gemini('gift'),
  },
  bow: {
    name: '리본',
    group: 'deco',
    color: PHOTO_STICKERS.bow.main,
    ...gemini('bow'),
  },
}

// The first set, second half (after the buttons in the panel).
export const CHRISTMAS_B = {
  heart: {
    name: '하트',
    group: 'shape',
    color: PHOTO_STICKERS.heart.main,
    ...gemini('heart'),
  },
  mitten: {
    name: '벙어리장갑',
    color: PHOTO_STICKERS.mitten.main,
    ...gemini('mitten'),
  },
  bell: {
    name: '종',
    color: PHOTO_STICKERS.bell.main,
    ...gemini('bell'),
  },
  ornament: {
    name: '오너먼트',
    color: PHOTO_STICKERS.ornament.main,
    ...gemini('ornament'),
  },
  snowman: {
    name: '눈사람',
    color: PHOTO_STICKERS.snowman.main,
    ...gemini('snowman'),
  },
  holly: {
    name: '호랑가시',
    color: PHOTO_STICKERS.holly.main,
    ...gemini('holly'),
  },
}

// Everyday and extra Christmas stickers.
export const EXTRA_STICKERS = {
  strawberry: {
    name: '딸기',
    group: 'daily',
    color: PHOTO_STICKERS.strawberry.main,
    ...gemini('strawberry'),
  },
  cherry: {
    name: '체리',
    group: 'daily',
    color: PHOTO_STICKERS.cherry.main,
    ...gemini('cherry'),
  },
  apple: {
    name: '사과',
    group: 'daily',
    color: PHOTO_STICKERS.apple.main,
    ...gemini('apple'),
  },
  cake: {
    name: '케이크',
    group: 'daily',
    color: PHOTO_STICKERS.cake.main,
    ...gemini('cake'),
  },
  cupcake: {
    name: '컵케이크',
    group: 'daily',
    color: PHOTO_STICKERS.cupcake.main,
    ...gemini('cupcake'),
  },
  cloud: {
    name: '구름',
    group: 'nature',
    color: PHOTO_STICKERS.cloud.main,
    ...gemini('cloud'),
  },
  rainbow: {
    name: '무지개',
    group: 'nature',
    color: PHOTO_STICKERS.rainbow.main,
    ...gemini('rainbow'),
  },
  moon: {
    name: '달',
    group: 'nature',
    color: PHOTO_STICKERS.moon.main,
    ...gemini('moon'),
  },
  sparkle: {
    name: '반짝이',
    group: 'shape',
    color: PHOTO_STICKERS.sparkle.main,
    ...gemini('sparkle'),
  },
  flower: {
    name: '꽃',
    group: 'nature',
    color: PHOTO_STICKERS.flower.main,
    ...gemini('flower'),
  },
  clover: {
    name: '네잎클로버',
    group: 'nature',
    color: PHOTO_STICKERS.clover.main,
    ...gemini('clover'),
  },
  mushroom: {
    name: '버섯',
    group: 'nature',
    color: PHOTO_STICKERS.mushroom.main,
    ...gemini('mushroom'),
  },
  bunting: {
    name: '가랜드',
    group: 'deco',
    color: PHOTO_STICKERS.bunting.main,
    ...gemini('bunting'),
  },
  letter: {
    name: '편지',
    group: 'deco',
    color: PHOTO_STICKERS.letter.main,
    ...gemini('letter'),
  },
  notes: {
    name: '음표',
    group: 'deco',
    color: PHOTO_STICKERS.notes.main,
    ...gemini('notes'),
  },
  bear: {
    name: '곰돌이',
    group: 'friends',
    color: PHOTO_STICKERS.bear.main,
    ...gemini('bear'),
  },
  bunny: {
    name: '토끼',
    group: 'friends',
    color: PHOTO_STICKERS.bunny.main,
    ...gemini('bunny'),
  },
  santa: {
    name: '산타클로스',
    group: 'christmas',
    color: PHOTO_STICKERS.santa.main,
    ...gemini('santa'),
  },
  sleigh: {
    name: '썰매 산타',
    group: 'christmas',
    color: PHOTO_STICKERS.sleigh.main,
    ...gemini('sleigh'),
  },
  rudolph: {
    name: '루돌프',
    group: 'christmas',
    color: PHOTO_STICKERS.rudolph.main,
    ...gemini('rudolph'),
  },
  reindeer: {
    name: '루돌프 인형',
    group: 'christmas',
    color: '#a8714a',
    ...gemini('reindeer'),
  },
  treeStar: {
    name: '별 트리',
    group: 'christmas',
    color: '#2f5a32',
    ...gemini('treeStar'),
  },
  gingerbread: {
    name: '진저브레드',
    group: 'christmas',
    color: PHOTO_STICKERS.gingerbread.main,
    ...gemini('gingerbread'),
  },
  gingerHouse: {
    name: '과자집',
    group: 'christmas',
    color: '#b97b37',
    ...gemini('gingerHouse'),
  },
  snowHouse: {
    name: '눈 쌓인 집',
    group: 'christmas',
    color: '#c8202a',
    ...gemini('snowHouse'),
  },
  wreath: {
    name: '리스',
    group: 'christmas',
    color: PHOTO_STICKERS.wreath.main,
    ...gemini('wreath'),
  },
  santaHat: {
    name: '산타 모자',
    group: 'christmas',
    color: PHOTO_STICKERS.santaHat.main,
    ...gemini('santaHat'),
  },
  mug: {
    name: '머그컵',
    group: 'deco',
    color: PHOTO_STICKERS.mug.main,
    ...gemini('mug'),
  },
}

// Shapes sewn in thread only, without felt (Gemini photos, project files
// stickers/embroidery/v1/), each in three thread colours.
const THREADS = [
  { key: 'Cream', color: '#e9e1d0' },
  { key: 'Red', color: '#d8403c' },
  { key: 'Navy', color: '#3f4f80' },
]
const STITCHED = [
  ['Sparkle', '섬광'],
  ['Sparkles', '반짝임'],
  ['Heart', '하트'],
  ['Star', '별'],
  ['Snowflake', '눈송이'],
  ['Xoxo', 'XOXO'],
]
export const STITCH_STICKERS = Object.fromEntries(
  THREADS.flatMap((t) =>
    STITCHED.map(([shape, name]) => {
      const key = `stitch${shape}${t.key}`
      return [key, { name: `스티치 ${name}`, group: 'stitch', color: t.color, ...gemini(key) }]
    }),
  ),
)

// One shape in several colours, each its own picture. The panel shows the first
// of each row; the others are picked as its colours.
export const SHADES = [
  ['starYellow', 'star'],
  ['cometWhite', 'cometBlack', 'cometYellow'],
  ['chunkyStar', 'chunkyStarWhite', 'chunkyStarBlack', 'chunkyStarYellow'],
  ['burstStar', 'burstStarWhite', 'burstStarBlack', 'burstStarPink'],
  ['swirl', 'swirlWhite', 'swirlBlack', 'swirlRed'],
  ...STITCHED.map(([shape]) => THREADS.map((t) => `stitch${shape}${t.key}`)),
]
