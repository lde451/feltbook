// Felt-art stickers, drawn like a felt quiet book: flat, rounded sheets of
// wool felt, layered one on another and sewn with thick embroidery
// floss (whip stitches over the edge, running stitches, French knots and
// star stitches), bead eyes and soft wool blush.
// Every sticker draws in a 100×100 box; `c` is the main felt colour the
// user picks. The filters used here live in FeltDefs.jsx.

// ---- Colours ----
export const CREAM = '#f8f1e3'
export const FLOSS = '#fbf5e9'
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
const fat = (d, w = 5, rule) => (p) => (
  <g strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" stroke={p.fill} fillRule={rule} {...p}>
    <path d={d} />
  </g>
)

// Paints a shape function as a felt piece.
const fill = (shape, c) => shape({ fill: c })

// Where floss goes into the felt it pulls a little dimple: a soft dark dot.
const HOLE = '#2a1810'

// Short stitches over the edge of a shape, all the way round (whip stitch).
// A wide dashed stroke of the outline, masked to a thin band along the edge,
// leaves only the short bits that cross it; the same dashes masked to a ring
// just inside them mark the needle holes. `wide` makes longer stitches.
export function Edge({ id, shape, c, wide = false, gap }) {
  const w = 2.4
  const g = gap ?? (wide ? 6.2 : 5.2)
  const band = wide ? 'feltBandWide' : 'feltBand'
  // Wide enough to reach the band on fattened shapes, narrow enough that
  // stitches from both sides of a tight inner corner do not cross.
  const sw = wide ? 12 : 9
  return (
    <>
      <mask id={id} maskUnits="userSpaceOnUse" x="-14" y="-14" width="130" height="130">
        <g filter={`url(#${band})`}>{shape({ fill: '#fff' })}</g>
      </mask>
      <mask id={`${id}h`} maskUnits="userSpaceOnUse" x="-14" y="-14" width="130" height="130">
        <g filter={`url(#${band}Hole)`}>{shape({ fill: '#fff' })}</g>
      </mask>
      <g mask={`url(#${id}h)`} opacity="0.4">
        {shape({ fill: 'none', stroke: HOLE, strokeWidth: sw + 2, strokeLinecap: 'butt', strokeDasharray: `${w + 0.8} ${g - 0.8}`, strokeDashoffset: 0.4 })}
      </g>
      <g filter="url(#flossEdge)">
        <g mask={`url(#${id})`}>{shape({ fill: 'none', stroke: c, strokeWidth: sw, strokeLinecap: 'butt', strokeDasharray: `${w} ${g}` })}</g>
      </g>
    </>
  )
}

// Running stitch of embroidery floss along a path (or along child shapes):
// flat thread colour lying on the felt with its own small shadow, and a needle
// hole just past each end. `dash` is "stitch gap"; a gap of 0 is a solid line.
export function Run({ d, c = FLOSS, w = 2.1, dash = '3.2 5', children, ...rest }) {
  const [len, gap] = String(dash).split(/\s+/).map(Number)
  const body = d ? <path d={d} /> : children
  const period = len + gap
  const holes = gap > 0 && (
    <g fill="none" stroke={HOLE} strokeOpacity="0.35" strokeWidth={w * 0.8} strokeLinecap="round" strokeLinejoin="round">
      <g strokeDasharray={`0.01 ${period - 0.01}`} strokeDashoffset={w * 0.35}>{body}</g>
      <g strokeDasharray={`0.01 ${period - 0.01}`} strokeDashoffset={-(len + w * 0.35)}>{body}</g>
    </g>
  )
  return (
    <g {...rest}>
      {holes}
      <g fill="none" stroke={c} strokeWidth={w} strokeDasharray={gap > 0 ? `${len} ${gap}` : undefined} strokeLinecap="round" strokeLinejoin="round" filter="url(#floss)">
        {body}
      </g>
    </g>
  )
}

// Solid floss line (back stitch, mouths, icing).
const Line = ({ d, c = INK, w = 1.9 }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" filter="url(#floss)" />
)

// French knots: little raised balls of floss.
export function Knots({ pts, c = FLOSS, r = 1.8 }) {
  return (
    <g filter="url(#floss)">
      {pts.map(([x, y, col], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={col ?? c} />
          <circle cx={x + r * 0.18} cy={y + r * 0.22} r={r * 0.8} fill="none" stroke="#000" strokeOpacity="0.14" strokeWidth={r * 0.35} />
          <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.42} fill="#fff" opacity="0.4" />
        </g>
      ))}
    </g>
  )
}

// Star stitches (an asterisk of straight stitches), slightly tilted, with a
// needle hole at each tip.
export function Stars({ pts, c = FLOSS, r = 3.4, w = 1.3, arms = 4 }) {
  const tips = []
  const d = pts
    .map(([x, y, rr = r]) =>
      Array.from({ length: arms }, (_, k) => {
        const a = ((k * 180) / arms + 12) * (Math.PI / 180)
        const dx = rr * Math.cos(a)
        const dy = rr * Math.sin(a)
        tips.push([x - dx * 1.12, y - dy * 1.12], [x + dx * 1.12, y + dy * 1.12])
        return `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`
      }).join(' '),
    )
    .join(' ')
  return (
    <>
      <g fill={HOLE} opacity="0.35">
        {tips.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={w * 0.55} />
        ))}
      </g>
      <Line d={d} c={c} w={w} />
    </>
  )
}

// Embroidered snowflake: three crossing stitches with a little V at each tip.
function SnowStitch({ x, y, r, c = FLOSS, w = 1.4 }) {
  const parts = []
  for (let k = 0; k < 6; k++) {
    const a = (k * 60 - 90) * (Math.PI / 180)
    const px = (t) => (x + t * Math.cos(a)).toFixed(1)
    const py = (t) => (y + t * Math.sin(a)).toFixed(1)
    const v = r * 0.6
    const side = (s) => {
      const b = a + s * 0.75
      return `${(x + v * Math.cos(a) + r * 0.32 * Math.cos(b)).toFixed(1)} ${(y + v * Math.sin(a) + r * 0.32 * Math.sin(b)).toFixed(1)}`
    }
    parts.push(`M${x} ${y} L${px(r)} ${py(r)} M${side(1)} L${px(v)} ${py(v)} L${side(-1)}`)
  }
  return <Line d={parts.join(' ')} c={c} w={w} />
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

// Soft wool blush.
export function Blush({ pts, rx = 5, ry = 3.2 }) {
  return (
    <g filter="url(#feltBlush)" fill="#ec8d8d" opacity="0.75">
      {pts.map(([x, y]) => (
        <ellipse key={`${x}${y}`} cx={x} cy={y} rx={rx} ry={ry} />
      ))}
    </g>
  )
}

// A felt piece sewn on top: shaded edge and a small shadow underneath.
const Piece = ({ children }) => <g filter="url(#feltPiece)">{children}</g>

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

export const HEART = 'M50 88 C20 66 8 50 8 32 C8 18 18 10 30 10 C40 10 46 16 50 24 C54 16 60 10 70 10 C82 10 92 18 92 32 C92 50 80 66 50 88 Z'
// Heart scaled around (cx, cy) as a transform string.
const heartAt = (cx, cy, k) => `translate(${cx} ${cy}) scale(${k}) translate(-50 -50)`

const TREE =
  'M50 9 C53 9 69 29 69 31 C69 34 61 34 61 36 C61 38 77 53 77 56 C77 59 68 59 68 61 C68 63 85 77 85 80 C85 84 81 85 77 85 H23 C19 85 15 84 15 80 C15 77 32 63 32 61 C32 59 23 59 23 56 C23 53 39 38 39 36 C39 34 31 34 31 31 C31 29 47 9 50 9 Z'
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
const RUDOLPH_HEAD = 'M50 92 C34 88 24 75 24 59 C24 43 33 35 43 36 C46 36 48 38 50 40 C52 38 54 36 57 36 C67 35 76 43 76 59 C76 75 66 88 50 92 Z'
const SANTA_HAT = 'M24 40 C26 20 40 8 58 8 C72 8 80 17 84 28 C80 32 77 36 76 40 Z'
const BEARD = 'M22 44 C18 64 30 86 50 95 C70 86 82 64 78 44 Z'
const FLOPPY_HAT = 'M12 74 C14 44 34 18 60 14 C76 12 88 22 86 38 L80 46 C78 36 72 32 66 34 C62 50 70 62 84 72 Z'

const cloudShape = (k = 1, dx = 0, dy = 0) => (p) => (
  <g transform={`translate(${dx} ${dy}) scale(${k})`} {...p}>
    <circle cx="30" cy="60" r="18" />
    <circle cx="50" cy="48" r="22" />
    <circle cx="72" cy="58" r="18" />
    <rect x="14" y="58" width="72" height="20" rx="10" />
  </g>
)

// Point on the bunting string (a symmetric quadratic curve, so x is linear in t).
function buntingAt(x) {
  const t = (x - 4) / 92
  return { y: 22 + 48 * t * (1 - t), slope: (Math.atan((48 - 96 * t) / 92) * 180) / Math.PI }
}

// Felt bow: two plump loops, tails with a V cut and a knot. Centre (cx, cy), scale k.
function FeltBow({ c, cx = 50, cy = 50, k = 1 }) {
  const t = `translate(${cx} ${cy}) scale(${k}) translate(-50 -50)`
  const th = flossFor(c)
  return (
    <g transform={t}>
      <Piece>
        {[1, -1].map((m) => (
          <g key={`t${m}`} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
            <path d="M45 50 C40 62 32 74 23 88 L32 87 L36 96 C46 82 51 68 54 54 Z" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />
          </g>
        ))}
      </Piece>
      <Piece>
        {[1, -1].map((m) => (
          <g key={`l${m}`} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
            <path d="M48 41 C42 26 27 13 14 16 C3 19 1 34 5 46 C9 59 26 61 37 56 C43 53 46 49 48 45 Z" fill={c} />
            <path d="M47 42 C42 35 33 31 26 34 C29 42 38 46 47 45 Z" fill="#000" opacity="0.12" />
          </g>
        ))}
      </Piece>
      {[1, -1].map((m) => (
        <g key={`s${m}`} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
          <Run d="M42 35 C37 26 26 20 16 22 C8 25 7 36 10 45 C13 53 24 56 33 53" c={th} />
          <Run d="M33 66 C30 72 28 78 26 84" c={th} />
        </g>
      ))}
      <Piece>
        <rect x="39" y="33" width="22" height="25" rx="9" fill={c} />
      </Piece>
      <Line d="M45 41 L55 50 M55 41 L45 50" c={th} w="1.5" />
    </g>
  )
}

// ---- The stickers ----

// Original Christmas set, first half (before the buttons in the panel).
export const CHRISTMAS_A = {
  tree: {
    name: '트리',
    color: '#2f6b4f',
    draw: (c, uid) => {
      const tree = fat(TREE, 4)
      return (
        <>
          <rect x="42" y="80" width="16" height="15" rx="4" fill={STEM_BROWN} />
          <Run d="M46 86 V92 M54 86 V92" c="#d9bfa3" />
          {fill(tree, c)}
          <Edge id={`e${uid}`} shape={tree} c={FLOSS} />
          <Run d="M38 44 Q50 51 62 42 M30 66 Q50 76 70 63" c={FLOSS} />
          <Knots
            r={2.4}
            pts={[
              [44, 47, BERRY_RED],
              [57, 45, GOLD],
              [36, 68, GOLD],
              [50, 72, BERRY_RED],
              [64, 66, GOLD],
              [42, 32, FLOSS],
              [60, 58, FLOSS],
              [28, 79, FLOSS],
              [72, 79, BERRY_RED],
            ]}
          />
          <Piece>
            <path d={starPath(50, 13, 10, 4.8)} fill={GOLD} stroke={GOLD} strokeWidth="3" strokeLinejoin="round" />
          </Piece>
          <Stars pts={[[50, 14, 3]]} c="#fff6dc" w={1} />
        </>
      )
    },
  },
  star: {
    name: '별',
    color: '#e9b949',
    draw: (c, uid) => {
      const star = fat(starPath(50, 54, 43, 21), 8)
      const th = flossFor(c)
      return (
        <>
          {fill(star, c)}
          <Edge id={`e${uid}`} shape={star} c={th} />
          <SnowStitch x={50} y={55} r={14} c={th} />
          <Knots pts={[[50, 55]]} c={th} r={1.6} />
        </>
      )
    },
  },
  snowflake: {
    name: '눈송이',
    color: '#a9cfea',
    draw: (c) => {
      const th = flossFor(c)
      const arms = [0, 60, 120, 180, 240, 300]
      return (
        <>
          <g stroke={c} strokeLinecap="round" fill="none">
            {arms.map((a) => (
              <g key={a} transform={`rotate(${a} 50 50)`}>
                <path d="M50 50 V9" strokeWidth="13" />
                <path d="M50 28 L40 19 M50 28 L60 19" strokeWidth="9" />
              </g>
            ))}
          </g>
          <circle cx="50" cy="50" r="13" fill={c} />
          <Run c={th}>
            {arms.map((a) => (
              <path key={a} d="M50 40 V12 M48 27 L42 21 M52 27 L58 21" transform={`rotate(${a} 50 50)`} />
            ))}
          </Run>
          <Knots pts={[[50, 50]]} c={th} r={2.6} />
        </>
      )
    },
  },
  stocking: {
    name: '양말',
    color: '#c8403f',
    draw: (c, uid) => {
      const sock = fat(STOCKING, 4)
      return (
        <>
          {fill(sock, c)}
          <Edge id={`e${uid}`} shape={sock} c={FLOSS} />
          <Stars pts={[[44, 42], [56, 56, 3], [40, 64, 2.6], [70, 78], [56, 72, 2.4]]} />
          <Piece>
            <rect x="23" y="7" width="50" height="20" rx="9" fill={CREAM} />
          </Piece>
          <Run c={tone(CREAM)}>
            <rect x="27.5" y="11.5" width="41" height="11" rx="5.5" />
          </Run>
          <Knots pts={[[36, 17, BERRY_RED], [48, 17, LEAF_GREEN], [60, 17, BERRY_RED]]} r={1.8} />
        </>
      )
    },
  },
  candy: {
    name: '지팡이 사탕',
    color: '#c8403f',
    // A plump felt cane with felt stripes, whip-stitched all round.
    draw: (c, uid) => {
      const cane = fat(CANE, 2)
      return (
        <>
          <defs>
            <pattern id={`stripe${uid}`} patternUnits="userSpaceOnUse" width="13" height="13" patternTransform="rotate(40)">
              <rect width="13" height="13" fill={CREAM} />
              <rect width="6" height="13" fill={c} />
            </pattern>
          </defs>
          {fill(cane, `url(#stripe${uid})`)}
          <Edge id={`e${uid}`} shape={cane} c={tone(c, 0.75)} />
        </>
      )
    },
  },
  gift: {
    name: '선물 상자',
    color: '#c8403f',
    draw: (c, uid) => {
      const box = (p) => <rect x="14" y="42" width="72" height="50" rx="7" {...p} />
      const lid = (p) => <rect x="9" y="30" width="82" height="17" rx="6" {...p} />
      return (
        <>
          {fill(box, c)}
          <Edge id={`e${uid}b`} shape={box} c={FLOSS} />
          <Knots pts={[[24, 56], [32, 78], [72, 58], [68, 80], [26, 86, GOLD], [78, 72, GOLD]]} r={1.9} />
          <Piece>
            <rect x="43" y="44" width="14" height="48" fill={GOLD} />
          </Piece>
          <Piece>
            {fill(lid, c)}
          </Piece>
          <Edge id={`e${uid}l`} shape={lid} c={FLOSS} />
          <Piece>
            <rect x="43" y="30" width="14" height="17" fill={GOLD} />
          </Piece>
          <Run d="M46 33 V90 M54 33 V90" />
          <Piece>
            <ellipse cx="37" cy="21" rx="14" ry="9" transform="rotate(-20 37 21)" fill={GOLD} />
            <ellipse cx="63" cy="21" rx="14" ry="9" transform="rotate(20 63 21)" fill={GOLD} />
          </Piece>
          <Run d="M44 23 C38 15 28 15 27 21 M56 23 C62 15 72 15 73 21" />
          <Piece>
            <circle cx="50" cy="26" r="6.5" fill="#d29e35" />
          </Piece>
          <Knots pts={[[50, 26]]} r={1.6} />
        </>
      )
    },
  },
  bow: {
    name: '리본',
    color: '#c8403f',
    // Puffy felt bow: two loops that swell outward and pinch into the knot,
    // a shaded fold inside each loop, and tails with a V cut.
    draw: (c) => <FeltBow c={c} />,
  },
}

// Original Christmas set, second half (after the buttons in the panel).
export const CHRISTMAS_B = {
  heart: {
    name: '하트',
    color: '#f4b6c2',
    draw: (c, uid) => {
      const heart = fat(HEART, 2)
      return (
        <>
          {fill(heart, c)}
          <Edge id={`e${uid}`} shape={heart} c={flossFor(c)} />
          <Knots
            r={2}
            pts={[
              [28, 30, FLOSS],
              [44, 38, GOLD],
              [64, 28, MINT],
              [74, 42, FLOSS],
              [32, 50, MINT],
              [52, 54, FLOSS],
              [68, 58, GOLD],
              [44, 70, SKY],
              [58, 40, SKY],
              [22, 40, GOLD],
            ]}
          />
        </>
      )
    },
  },
  mitten: {
    name: '벙어리장갑',
    color: '#2f6b4f',
    draw: (c, uid) => {
      const mitten = fat(MITTEN, 4)
      return (
        <>
          {fill(mitten, c)}
          <Edge id={`e${uid}`} shape={mitten} c={FLOSS} />
          <SnowStitch x={50} y={44} r={12} />
          <Knots pts={[[36, 64], [62, 66], [40, 28], [64, 30]]} r={1.7} />
          <Piece>
            <rect x="21" y="73" width="60" height="21" rx="9" fill={CREAM} />
          </Piece>
          <Run c={tone(CREAM)}>
            <rect x="25.5" y="77.5" width="51" height="12" rx="6" />
          </Run>
        </>
      )
    },
  },
  bell: {
    name: '종',
    color: '#e9b949',
    draw: (c, uid) => {
      const bell = fat(BELL, 3)
      const th = flossFor(c)
      return (
        <>
          <Piece>
            <circle cx="50" cy="84" r="9" fill={BERRY_RED} />
          </Piece>
          {fill(bell, c)}
          <Edge id={`e${uid}`} shape={bell} c={th} />
          <Run d="M24 66 Q50 72 76 66" c={th} />
          <Stars pts={[[38, 44], [56, 36, 3], [62, 54], [44, 58, 2.6]]} c={th} />
          <Knots pts={[[32, 72, BERRY_RED], [50, 74, BERRY_RED], [68, 72, BERRY_RED]]} r={2} />
        </>
      )
    },
  },
  ornament: {
    name: '오너먼트',
    color: '#2c3e66',
    // Round felt ornament with a snowy hill and a little tree, like a winter scene.
    draw: (c, uid) => {
      const disc = (p) => <circle cx="50" cy="57" r="38" {...p} />
      return (
        <>
          <Piece>
            <rect x="41" y="8" width="18" height="13" rx="3.5" fill={GOLD} />
          </Piece>
          <Run d="M45 11 V18 M50 11 V18 M55 11 V18" c="#a87a24" dash="0.1 0" />
          {fill(disc, c)}
          <defs>
            <clipPath id={`disc${uid}`}>
              <circle cx="50" cy="57" r="38" />
            </clipPath>
          </defs>
          <g clipPath={`url(#disc${uid})`}>
            <Piece>
              <path d="M8 72 C26 60 46 66 64 62 C76 60 84 63 94 66 V100 H6 Z" fill={CREAM} />
            </Piece>
          </g>
          <Piece>
            <rect x="32.5" y="56" width="5" height="7" rx="1" fill={STEM_BROWN} />
            <path d="M35 34 L44 57 H26 Z" fill={LEAF_GREEN} stroke={LEAF_GREEN} strokeWidth="3" strokeLinejoin="round" />
          </Piece>
          <Run d="M31 47 L39 44 M29 53 L41 50" c="#cfe0b0" w="1.2" dash="0.1 0" />
          <Knots pts={[[35, 33, GOLD]]} r={2.3} />
          <Knots
            r={1.5}
            pts={[
              [56, 30],
              [68, 38],
              [52, 44],
              [76, 52],
              [62, 52],
              [26, 36],
              [46, 26],
              [80, 34],
              [20, 56],
            ]}
          />
          <Stars pts={[[66, 28, 3.4], [22, 46, 2.6]]} />
          <Edge id={`e${uid}`} shape={disc} c="#d8b98a" wide />
        </>
      )
    },
  },
  snowman: {
    name: '눈사람',
    color: '#c8403f',
    // Snowman cut as one piece, with a felt scarf, carrot nose and bead eyes.
    draw: (c, uid) => {
      const body = (p) => (
        <g {...p}>
          <circle cx="50" cy="32" r="19" />
          <circle cx="50" cy="68" r="26" />
        </g>
      )
      return (
        <>
          {fill(body, CREAM)}
          <Edge id={`e${uid}`} shape={body} c={tone(CREAM)} />
          <Eyes pts={[[43, 29], [57, 29]]} r={2.7} />
          <Blush pts={[[37, 37], [63, 37]]} rx={4} ry={2.6} />
          <Piece>
            <path d="M50 33 L66 37 Q67 38.5 66 39.5 L50 41 Z" fill="#ec8c3a" stroke="#ec8c3a" strokeWidth="2" strokeLinejoin="round" />
          </Piece>
          <Eyes pts={[[50, 66], [50, 78]]} r={2.8} />
          <Piece>
            <path d="M29 47 C40 53 60 53 71 47 L72 55 C60 62 40 62 28 55 Z" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />
            <path d="M56 54 L67 53 L71 78 L61 79 Z" fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round" />
          </Piece>
          <Run d="M31 52 C42 57 58 57 69 52 M60 57 L64 75" c={flossFor(c)} />
          <Line d="M62 79 L62 84 M65 78.6 L65.5 83.6 M68 78.2 L69 83.2" c={c} w="1.6" />
        </>
      )
    },
  },
  holly: {
    name: '호랑가시',
    color: '#2f6b4f',
    // Three holly leaves with a feather-stitched vein and red berries on top.
    draw: (c, uid) => {
      const leaves = [
        { t: 'translate(46 50) rotate(200)', col: c },
        { t: 'translate(54 50) rotate(-20)', col: c },
        { t: 'translate(50 52) rotate(90) scale(0.95)', col: LIGHT_LEAF },
      ]
      const vein = 'M4 0 H37'
      const feather = 'M14 0 L19 -5 M14 0 L19 5 M24 0 L29 -5 M24 0 L29 5'
      return (
        <>
          {leaves.map(({ t, col }, i) => {
            const leaf = (p) => <path d={HOLLY_LEAF} transform={t} strokeWidth="2" strokeLinejoin="round" stroke={p.fill} {...p} />
            return (
              <g key={i}>
                {i === 2 ? <Piece>{fill(leaf, col)}</Piece> : fill(leaf, col)}
                <Edge id={`e${uid}${i}`} shape={leaf} c={i === 2 ? '#f4f7e6' : '#d9e6c0'} gap={5.4} />
                <g transform={t}>
                  <Line d={vein} c={i === 2 ? '#eef3d8' : '#cfe0b0'} w="1.2" />
                  <Line d={feather} c={i === 2 ? '#eef3d8' : '#cfe0b0'} w="1" />
                </g>
              </g>
            )
          })}
          <Piece>
            <circle cx="43" cy="46" r="8.5" fill={BERRY_RED} />
            <circle cx="57" cy="46" r="8.5" fill={BERRY_RED} />
            <circle cx="50" cy="35" r="8.5" fill={BERRY_RED} />
          </Piece>
          <Line d="M41 44 L45 48 M45 44 L41 48 M55 44 L59 48 M59 44 L55 48 M48 33 L52 37 M52 33 L48 37" c={FLOSS} w="1.3" />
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
    draw: (c, uid) => {
      const berry = fat(BERRY, 2)
      const seeds = [
        [32, 48], [50, 46], [68, 48], [40, 60], [60, 60], [28, 62], [72, 62], [50, 72], [38, 74], [62, 74], [50, 84],
      ]
      return (
        <>
          {fill(berry, c)}
          <Edge id={`e${uid}`} shape={berry} c={FLOSS} />
          <Line d={seeds.map(([x, y]) => `M${x - 0.6} ${y - 1.4} L${x + 0.6} ${y + 1.4}`).join(' ')} c="#fff0b8" w="1.9" />
          <Piece>
            <path d={starPath(50, 33, 21, 8)} fill={LEAF_GREEN} stroke={LEAF_GREEN} strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M50 27 Q51 15 58 9" fill="none" stroke={LEAF_GREEN} strokeWidth="5.5" strokeLinecap="round" />
          </Piece>
          <Run d="M50 33 L50 18 M50 33 L36 29 M50 33 L64 29 M50 33 L42 44 M50 33 L58 44" c="#d7e6bb" w="1.2" />
        </>
      )
    },
  },
  cherry: {
    name: '체리',
    group: 'daily',
    color: '#c8403f',
    draw: (c, uid) => {
      const left = (p) => <circle cx="34" cy="70" r="19" {...p} />
      const right = (p) => <circle cx="68" cy="66" r="19" {...p} />
      return (
        <>
          <Piece>
            <path d="M34 62 Q38 34 60 14 M66 58 Q64 34 60 14" fill="none" stroke="#6b7d3a" strokeWidth="4.5" strokeLinecap="round" />
            <ellipse cx="74" cy="16" rx="14" ry="7.5" transform="rotate(-20 74 16)" fill={LEAF_GREEN} />
          </Piece>
          <Run d="M63 19 Q74 14 86 12" c="#d7e6bb" w="1.3" />
          {fill(left, c)}
          <Edge id={`e${uid}a`} shape={left} c={FLOSS} />
          <Piece>{fill(right, c)}</Piece>
          <Edge id={`e${uid}b`} shape={right} c={FLOSS} />
          <Line d="M25 64 Q27 59 32 57 M59 60 Q61 55 66 53" c="#fff" w="1.8" />
        </>
      )
    },
  },
  apple: {
    name: '사과',
    group: 'daily',
    color: '#c8403f',
    draw: (c, uid) => {
      const apple = fat(APPLE, 2)
      return (
        <>
          <Piece>
            <path d="M50 32 Q49 18 54 9" fill="none" stroke={STEM_BROWN} strokeWidth="5.5" strokeLinecap="round" />
            <ellipse cx="67" cy="18" rx="13.5" ry="7" transform="rotate(-25 67 18)" fill={LEAF_GREEN} />
          </Piece>
          <Run d="M57 22 Q67 18 78 13" c="#d7e6bb" w="1.3" />
          {fill(apple, c)}
          <Edge id={`e${uid}`} shape={apple} c={FLOSS} />
          <Line d="M24 50 Q25 41 32 36" c="#fff" w="2" />
          <Stars pts={[[64, 54, 3], [40, 70, 2.6], [62, 76, 2.4]]} />
        </>
      )
    },
  },
  cake: {
    name: '케이크',
    group: 'daily',
    color: '#f4b6c2',
    draw: (c, uid) => {
      const sponge = (p) => <rect x="16" y="44" width="68" height="46" rx="8" {...p} />
      const icing = (p) => (
        <path
          d="M16 52 V46 Q16 37 25 37 H75 Q84 37 84 46 V55 Q80 61 76 55 Q72 49 67 58 Q63 64 58 55 Q54 49 50 57 Q46 63 42 55 Q38 49 33 58 Q29 64 25 55 Q21 49 16 52 Z"
          strokeWidth="1.5"
          strokeLinejoin="round"
          stroke={p.fill}
          {...p}
        />
      )
      return (
        <>
          {fill(sponge, '#f1d3a6')}
          <Edge id={`e${uid}`} shape={sponge} c={tone('#f1d3a6')} />
          <Piece>
            <rect x="16" y="68" width="68" height="7" fill={CREAM} />
          </Piece>
          <Knots pts={[[26, 71.5, BERRY_RED], [40, 71.5, BERRY_RED], [54, 71.5, BERRY_RED], [68, 71.5, BERRY_RED]]} r={1.6} />
          <Piece>{fill(icing, c)}</Piece>
          <Run d="M22 44 H78" c={flossFor(c)} />
          <Knots pts={[[30, 49, '#fff'], [44, 47, GOLD], [58, 50, MINT], [70, 46, '#fff'], [52, 42, SKY]]} r={1.5} />
          <Piece>
            <rect x="46" y="16" width="8" height="22" rx="2.5" fill={SKY} />
            <path d="M50 3 Q57 10 50 15 Q43 10 50 3 Z" fill="#f6c35a" stroke="#f6c35a" strokeWidth="1.5" strokeLinejoin="round" />
          </Piece>
          <Run d="M47 22 L53 26 M47 29 L53 33" c="#fff" w="1.3" dash="0.1 0" />
          {[28, 72].map((x) => (
            <Piece key={x}>
              <path d={`M${x} 41 C${x - 8} 38 ${x - 8} 28 ${x - 4} 27 C${x - 2} 26 ${x + 2} 26 ${x + 4} 27 C${x + 8} 28 ${x + 8} 38 ${x} 41 Z`} fill="#d9474b" />
              <path d={`M${x - 4.5} 27 L${x} 23.5 L${x + 4.5} 27`} fill="none" stroke={LEAF_GREEN} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            </Piece>
          ))}
        </>
      )
    },
  },
  cupcake: {
    name: '컵케이크',
    group: 'daily',
    color: '#a9cfea',
    draw: (c, uid) => {
      const cup = fat('M22 56 H78 L69 92 H31 Z', 4)
      const frosting = (p) => (
        <g {...p}>
          <circle cx="29" cy="52" r="12" />
          <circle cx="43" cy="42" r="14" />
          <circle cx="58" cy="42" r="14" />
          <circle cx="71" cy="52" r="12" />
          <circle cx="50" cy="30" r="12" />
          <rect x="17" y="50" width="66" height="12" rx="6" />
        </g>
      )
      return (
        <>
          {fill(cup, c)}
          <Edge id={`e${uid}c`} shape={cup} c={flossFor(c)} />
          <Run d="M36 62 L39 88 M50 62 V88 M64 62 L61 88" c={flossFor(c)} />
          <Piece>{fill(frosting, CREAM)}</Piece>
          <Edge id={`e${uid}f`} shape={frosting} c={tone(CREAM)} />
          <Line d="M29 47 L35 50" c={ROSE} w="2.2" />
          <Line d="M42 35 L47 31" c="#f6d77c" w="2.2" />
          <Line d="M58 47 L62 53" c={MINT} w="2.2" />
          <Line d="M64 37 L70 35" c={ROSE} w="2.2" />
          <Line d="M38 53 L44 54" c="#c9b3e4" w="2.2" />
          <Line d="M50 16 Q52 8 58 5" c="#5f7d3a" w="2.6" />
          <Piece>
            <circle cx="50" cy="20" r="7.5" fill={BERRY_RED} />
          </Piece>
          <Line d="M47 17.5 Q48.5 16 50.5 16" c="#fff" w="1.3" />
        </>
      )
    },
  },
  cloud: {
    name: '구름',
    group: 'nature',
    color: CREAM,
    draw: (c, uid) => {
      const cloud = cloudShape()
      return (
        <>
          {fill(cloud, c)}
          <Edge id={`e${uid}`} shape={cloud} c={flossFor(c)} />
          <Stars pts={[[40, 58, 2.6], [60, 52, 2.2]]} c={flossFor(c)} w={1} />
        </>
      )
    },
  },
  rainbow: {
    name: '무지개',
    group: 'nature',
    color: '#f4b6c2',
    draw: (c, uid) => {
      const bands = [
        [44, c],
        [35.5, '#f9c9a4'],
        [27, '#f8e08e'],
        [18.5, SKY],
      ]
      const band = (R) => `M${50 - R} 74 A${R} ${R} 0 0 1 ${50 + R} 74 H${50 + R - 8.5} A${R - 8.5} ${R - 8.5} 0 0 0 ${50 - R + 8.5} 74 Z`
      const cloudL = cloudShape(0.36, -2, 52)
      const cloudR = cloudShape(0.36, 66, 52)
      return (
        <>
          {bands.map(([R, col], i) => (
            <g key={R}>
              {i === 0 ? (
                <path d={band(R)} fill={col} stroke={col} strokeWidth="1" />
              ) : (
                <Piece>
                  <path d={band(R)} fill={col} stroke={col} strokeWidth="1" />
                </Piece>
              )}
              <Run d={`M${50 - R + 4.2} 74 A${R - 4.2} ${R - 4.2} 0 0 1 ${50 + R - 4.2} 74`} c={flossFor(col)} w="1.3" />
            </g>
          ))}
          <Piece>{fill(cloudL, CREAM)}</Piece>
          <Edge id={`e${uid}l`} shape={cloudL} c={tone(CREAM)} gap={3.6} />
          <Piece>{fill(cloudR, CREAM)}</Piece>
          <Edge id={`e${uid}r`} shape={cloudR} c={tone(CREAM)} gap={3.6} />
        </>
      )
    },
  },
  moon: {
    name: '달',
    group: 'nature',
    color: '#f8e08e',
    draw: (c, uid) => {
      const moon = fat(MOON, 2)
      return (
        <>
          {fill(moon, c)}
          <Edge id={`e${uid}`} shape={moon} c={flossFor(c)} />
          <Line d="M20 54 Q24 58 28 54" c={INK} w="2" />
          <Blush pts={[[25, 63]]} rx={4.5} ry={2.8} />
          <Stars pts={[[40, 30, 2.6], [32, 78, 2.6], [52, 84, 2.2]]} c={flossFor(c)} w={1} />
          <Piece>
            <path d={starPath(83, 22, 10, 4.5)} fill={c} stroke={c} strokeWidth="2.5" strokeLinejoin="round" />
          </Piece>
          <Knots pts={[[83, 23]]} c={flossFor(c)} r={1.5} />
        </>
      )
    },
  },
  sparkle: {
    name: '반짝이',
    group: 'nature',
    color: '#f8e08e',
    draw: (c, uid) => {
      const sparkle = fat(SPARKLE, 4)
      return (
        <>
          {fill(sparkle, c)}
          <Edge id={`e${uid}`} shape={sparkle} c={flossFor(c)} />
          <Knots pts={[[50, 50]]} c="#fff" r={2.6} />
        </>
      )
    },
  },
  flower: {
    name: '꽃',
    group: 'nature',
    color: '#f4b6c2',
    // One plump piece like a flower-shaped button: five wide, rounded petals
    // joined by shallow notches, and a small deeper-pink centre sewn on.
    draw: (c, uid) => {
      const flower = fat(scallop(50, 52, 22, 5, 15.3, -54, true), 3)
      const [h, sat, l] = hexToHsl(c)
      const centre = `hsl(${h.toFixed(0)} ${(Math.min(1, sat * 1.1) * 100).toFixed(0)}% ${(l * 0.82 * 100).toFixed(0)}%)`
      return (
        <>
          {fill(flower, c)}
          <Edge id={`e${uid}`} shape={flower} c={flossFor(c)} />
          <Piece>
            <circle cx="50" cy="52" r="12.5" fill={centre} />
          </Piece>
          <Run c={FLOSS} w="1.8" dash="2.4 3.6">
            <circle cx="50" cy="52" r="8.5" />
          </Run>
        </>
      )
    },
  },
  clover: {
    name: '네잎클로버',
    group: 'nature',
    color: '#6a9e5f',
    draw: (c, uid) => {
      const clover = (p) => (
        <g {...p}>
          {[45, 135, 225, 315].map((a) => (
            <path key={a} d={HEART} transform={`rotate(${a} 50 50) translate(50 50) scale(0.42) translate(-50 -88)`} />
          ))}
        </g>
      )
      return (
        <>
          <Piece>
            <path d="M52 56 Q58 76 70 92" fill="none" stroke={c} strokeWidth="6.5" strokeLinecap="round" />
          </Piece>
          {fill(clover, c)}
          <Edge id={`e${uid}`} shape={clover} c={FLOSS} />
          <Run c={FLOSS}>
            {[45, 135, 225, 315].map((a) => (
              <path key={a} d="M50 46 V27" transform={`rotate(${a} 50 50)`} />
            ))}
          </Run>
          <Knots pts={[[50, 50]]} r={2} />
        </>
      )
    },
  },
  mushroom: {
    name: '버섯',
    group: 'nature',
    color: '#c8403f',
    draw: (c, uid) => {
      const cap = fat('M8 60 Q8 16 50 14 Q92 16 92 60 Q92 66 85 66 H15 Q8 66 8 60 Z', 3)
      return (
        <>
          <path d="M37 58 Q33 84 39 92 H61 Q67 84 63 58 Z" fill={CREAM} stroke={CREAM} strokeWidth="2" strokeLinejoin="round" />
          <Run d="M42 66 Q39 82 43 87 H57 Q61 82 58 66" c={tone(CREAM)} />
          <Piece>{fill(cap, c)}</Piece>
          <Edge id={`e${uid}`} shape={cap} c={FLOSS} />
          <Piece>
            <g fill={CREAM}>
              <circle cx="30" cy="38" r="7" />
              <circle cx="53" cy="28" r="6" />
              <circle cx="72" cy="42" r="8" />
              <circle cx="47" cy="50" r="5" />
              <circle cx="20" cy="54" r="3.5" />
              <circle cx="82" cy="56" r="3.5" />
            </g>
          </Piece>
        </>
      )
    },
  },
  bunting: {
    name: '가랜드',
    group: 'deco',
    color: '#f4b6c2',
    draw: (c, uid) => (
      <>
        <Line d="M4 22 Q50 46 96 22" c="#b08a64" w="2.4" />
        {/* Twist of the cord */}
        <path d="M4 22 Q50 46 96 22" fill="none" stroke="#e9d6bd" strokeWidth="1.2" strokeDasharray="1.4 2" />
        {[
          [18, c],
          [39, '#f8e08e'],
          [61, c],
          [82, SKY],
        ].map(([x, col], i) => {
          const { y, slope } = buntingAt(x)
          const flag = fat(`M${x - 11} ${y - 1} H${x + 11} L${x} ${y + 38} Z`, 3)
          return (
            <g key={x} transform={`rotate(${slope} ${x} ${y})`}>
              <Piece>{fill(flag, col)}</Piece>
              <Edge id={`e${uid}${i}`} shape={flag} c={flossFor(col)} gap={3.9} />
              <Knots pts={[[x, y + 12]]} c={flossFor(col)} r={1.8} />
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
    draw: (c, uid) => {
      const env = (p) => <rect x="8" y="22" width="84" height="58" rx="7" {...p} />
      const th = flossFor(c)
      return (
        <>
          {fill(env, c)}
          <Edge id={`e${uid}`} shape={env} c={th} />
          <Run d="M13 30 L48 56 Q50 57.5 52 56 L87 30 M13 74 L40 54 M87 74 L60 54" c={th} />
          <Piece>
            <path d={HEART} transform={heartAt(50, 58, 0.22)} fill="#d9474b" />
          </Piece>
          <Run c={FLOSS} w="1.1" dash="1.4 1.8">
            <path d={HEART} transform={heartAt(50, 58, 0.15)} />
          </Run>
        </>
      )
    },
  },
  notes: {
    name: '음표',
    group: 'deco',
    color: '#2c3e66',
    draw: (c, uid) => {
      const notes = (p) => (
        <g strokeLinejoin="round" stroke={p.fill} strokeWidth="2" {...p}>
          <ellipse cx="28" cy="76" rx="12.5" ry="9.5" transform="rotate(-20 28 76)" />
          <ellipse cx="70" cy="68" rx="12.5" ry="9.5" transform="rotate(-20 70 68)" />
          <rect x="34" y="24" width="6" height="52" rx="2" />
          <rect x="76" y="16" width="6" height="52" rx="2" />
          <path d="M34 22 L82 12 V26 L34 36 Z" />
        </g>
      )
      return (
        <>
          {fill(notes, c)}
          <Run d="M38 27 L78 19 M37 32 V70 M79 24 V62" c={FLOSS} w="1.3" />
          <Run c={FLOSS} w="1.3">
            <ellipse cx="28" cy="76" rx="6.5" ry="4" transform="rotate(-20 28 76)" />
            <ellipse cx="70" cy="68" rx="6.5" ry="4" transform="rotate(-20 70 68)" />
          </Run>
          <Stars pts={[[14, 46, 3], [92, 42, 2.6]]} c={GOLD} w={1.3} />
        </>
      )
    },
  },
  bear: {
    name: '곰돌이',
    group: 'friends',
    color: '#c99a6e',
    draw: (c, uid) => {
      // Ears are their own pieces tucked behind the face, each sewn round.
      const ears = [22, 78].map((x) => (p) => <circle cx={x} cy="28" r="14" {...p} />)
      const head = (p) => <ellipse cx="50" cy="56" rx="38" ry="34" {...p} />
      return (
        <>
          {ears.map((ear, i) => (
            <g key={i}>
              {fill(ear, c)}
              <Edge id={`e${uid}${i}`} shape={ear} c={flossFor(c)} />
            </g>
          ))}
          <Piece>
            <circle cx="22" cy="28" r="7" fill="#f2c4c0" />
            <circle cx="78" cy="28" r="7" fill="#f2c4c0" />
          </Piece>
          <Piece>{fill(head, c)}</Piece>
          <Edge id={`e${uid}`} shape={head} c={flossFor(c)} />
          <Piece>
            <ellipse cx="50" cy="68" rx="16" ry="12" fill="#f7ead8" />
          </Piece>
          <Run c={tone('#f7ead8')} w="1.2">
            <ellipse cx="50" cy="68" rx="12.5" ry="8.5" />
          </Run>
          <Piece>
            <ellipse cx="50" cy="63" rx="5.5" ry="4" fill={INK} />
          </Piece>
          <Line d="M50 66 V70 M50 70 Q46 74 43 71 M50 70 Q54 74 57 71" w="1.8" />
          <Eyes pts={[[35, 52], [65, 52]]} r={3.2} />
          <Blush pts={[[27, 64], [73, 64]]} rx={6} ry={3.6} />
        </>
      )
    },
  },
  bunny: {
    name: '토끼',
    group: 'friends',
    color: CREAM,
    draw: (c, uid) => {
      const ears = [
        (p) => <ellipse cx="35" cy="28" rx="10.5" ry="24" transform="rotate(-10 35 28)" {...p} />,
        (p) => <ellipse cx="65" cy="28" rx="10.5" ry="24" transform="rotate(10 65 28)" {...p} />,
      ]
      const head = (p) => <ellipse cx="50" cy="64" rx="36" ry="30" {...p} />
      return (
        <>
          {ears.map((ear, i) => (
            <g key={i}>
              {fill(ear, c)}
              <Edge id={`e${uid}${i}`} shape={ear} c={flossFor(c)} />
            </g>
          ))}
          <Piece>
            <ellipse cx="35" cy="30" rx="4.8" ry="15" transform="rotate(-10 35 30)" fill={ROSE} />
            <ellipse cx="65" cy="30" rx="4.8" ry="15" transform="rotate(10 65 30)" fill={ROSE} />
          </Piece>
          <Piece>{fill(head, c)}</Piece>
          <Edge id={`e${uid}`} shape={head} c={flossFor(c)} />
          <Eyes pts={[[38, 62], [62, 62]]} r={3} />
          <Piece>
            <path d="M46.5 67 H53.5 L50 70.5 Z" fill="#ef8a7a" stroke="#ef8a7a" strokeWidth="2" strokeLinejoin="round" />
          </Piece>
          <Line d="M50 70.5 V73 M44 73 Q47 76 50 73 Q53 76 56 73" w="1.6" />
          <Blush pts={[[28, 71], [72, 71]]} rx={6} ry={3.6} />
        </>
      )
    },
  },
  santa: {
    name: '산타클로스',
    group: 'christmas',
    color: '#c8403f',
    // Santa face ornament: hat with a pompom, fur band, a big beard,
    // moustache, round nose and bead eyes.
    draw: (c, uid) => {
      const hat = fat(SANTA_HAT, 3)
      const beard = fat(BEARD, 4)
      const th = tone(CREAM)
      return (
        <>
          {fill(hat, c)}
          <Edge id={`e${uid}h`} shape={hat} c={FLOSS} />
          <Run d="M31 34 C33 21 43 14 57 14 C67 14 74 19 77 25" c={FLOSS} />
          <Piece>
            <circle cx="81" cy="31" r="8.5" fill={CREAM} />
          </Piece>
          <Piece>{fill(beard, CREAM)}</Piece>
          <Edge id={`e${uid}b`} shape={beard} c={th} />
          <Piece>
            <ellipse cx="50" cy="54" rx="20" ry="12.5" fill={SKIN} />
          </Piece>
          <Eyes pts={[[42, 52], [58, 52]]} r={2.7} />
          <Blush pts={[[35, 58], [65, 58]]} rx={4.5} ry={2.8} />
          <Piece>
            <ellipse cx="41" cy="65" rx="10" ry="5.5" transform="rotate(14 41 65)" fill={CREAM} />
            <ellipse cx="59" cy="65" rx="10" ry="5.5" transform="rotate(-14 59 65)" fill={CREAM} />
          </Piece>
          <Run d="M33 63 Q41 67 49 66 M51 66 Q59 67 67 63" c={th} w="1.2" />
          <Piece>
            <circle cx="50" cy="61" r="4.8" fill="#ef9a86" />
          </Piece>
          <Run d="M34 76 Q50 86 66 76" c={th} />
          <Piece>
            <rect x="17" y="33" width="66" height="15" rx="7.5" fill={CREAM} />
          </Piece>
          <Run c={th}>
            <rect x="21.5" y="37.5" width="57" height="6" rx="3" />
          </Run>
        </>
      )
    },
  },
  sleigh: {
    name: '썰매 산타',
    group: 'christmas',
    color: '#c8403f',
    draw: (c) => (
      <>
        {/* Sparkly trail of stitches behind the sleigh */}
        <Run d="M2 92 Q14 84 22 82" c={GOLD} w="1.8" />
        <Stars pts={[[8, 76, 3.6], [24, 92, 2.8]]} c={GOLD} w={1.3} />
        <g transform="translate(50 54) scale(0.86) translate(-50 -50) rotate(-15 50 55)">
          {/* Reindeer, leaping ahead: front legs reach forward, back legs stretch out behind */}
          <g transform="translate(9 -7)">
            <g stroke="#8f6a50" strokeWidth="4" strokeLinecap="round" fill="none">
              <path d="M83 55 Q88 61 94 62" />
              <path d="M77 55 Q71 61 65 62" />
            </g>
            <Piece>
              <ellipse cx="80" cy="50" rx="14" ry="8" fill="#a47e5f" />
              <g stroke="#a47e5f" strokeWidth="4.4" strokeLinecap="round" fill="none">
                <path d="M87 54 Q93 57 99 55" />
                <path d="M73 54 Q67 57 61 55" />
              </g>
            </Piece>
            <g fill={DARK_BROWN}>
              <circle cx="99.5" cy="55" r="2.4" />
              <circle cx="94.5" cy="62" r="2.2" />
              <circle cx="60.5" cy="55" r="2.4" />
              <circle cx="64.5" cy="62" r="2.2" />
            </g>
            <Run d="M70 49 Q80 46 90 48" c="#e6d2bd" w="1.1" />
            <Piece>
              <path d="M88 47 L92 37" stroke="#a47e5f" strokeWidth="7" strokeLinecap="round" />
              <g stroke={DARK_BROWN} strokeWidth="2.4" strokeLinecap="round" fill="none">
                <path d="M91 30 L88 20 M89 24 L84 21 M94 29 L97 20 M96 24 L100 22" />
              </g>
              <ellipse cx="94" cy="33" rx="7" ry="5.5" fill="#a47e5f" />
              <ellipse cx="99" cy="35" rx="4.5" ry="3.6" fill="#a47e5f" />
              <ellipse cx="88" cy="30" rx="3.6" ry="2" transform="rotate(-30 88 30)" fill="#a47e5f" />
            </Piece>
            <Piece>
              <circle cx="102.5" cy="34.5" r="2.8" fill="#d9474b" />
            </Piece>
            <Eyes pts={[[94.5, 31.5]]} r={1.4} />
            <Line d="M70 50 Q78 46 90 44" c="#c8403f" w="2.4" />
            <Knots pts={[[85, 45, GOLD]]} r={1.9} />
          </g>
          {/* Reins from the sleigh */}
          <Line d="M40 44 Q62 34 79 43" c={GOLD} w="1.4" />
          {/* Gift sack and Santa */}
          <Piece>
            <ellipse cx="14" cy="44" rx="9" ry="11" fill="#c4a283" />
          </Piece>
          <Line d="M10 34 Q14 30 18 34" c={STEM_BROWN} w="2" />
          <Run d="M9 40 Q14 52 19 40" c="#efe1cf" w="1.1" />
          <Piece>
            <ellipse cx="32" cy="46" rx="11" ry="12" fill={c} />
          </Piece>
          <Piece>
            <circle cx="34" cy="30" r="7.5" fill={SKIN} />
            <g fill={CREAM}>
              <circle cx="31" cy="35" r="4.5" />
              <circle cx="35" cy="37" r="5" />
              <circle cx="39" cy="34" r="4" />
            </g>
          </Piece>
          <Eyes pts={[[37, 28]]} r={1.4} />
          <g transform="translate(0 -2.5)">
            <Piece>
              <path d="M26.5 26 C27 17 33 12 40 12.5 C45.5 13 48.5 17.5 49.5 23 L45.5 24 C44.5 21 43 19.5 41 19.5 C41.8 21.5 42.2 23.5 42 26 Z" fill={c} />
              <circle cx="49" cy="24" r="3.2" fill={CREAM} />
              <rect x="24.5" y="23" width="20" height="5.5" rx="2.75" fill={CREAM} />
            </Piece>
          </g>
          <Piece>
            <path d="M38 44 Q44 42 46 38" stroke={c} strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="46.5" cy="38" r="2.6" fill={CREAM} />
          </Piece>
          {/* Sleigh: tall back on the left, low curled front */}
          <Piece>
            <path d="M6 48 Q4 48 4 52 V62 Q4 72 16 72 H46 Q58 72 60 60 Q60 54 66 54 Q70 54 70 50 Q64 47 58 52 L56 56 H16 V52 Q16 48 12 48 Z" fill={GOLD} />
          </Piece>
          <Piece>
            <path d="M8 52 Q8 50 9 50 H11 Q13 50 13 53 V60 H55 Q56 66 46 69 H17 Q8 69 8 62 Z" fill={c} />
          </Piece>
          <Run d="M12 64 H50" c={FLOSS} />
          <Knots pts={[[22, 57, FLOSS], [34, 57, FLOSS], [46, 57, FLOSS]]} r={1.5} />
          <g stroke={STEM_BROWN} strokeWidth="2.6" strokeLinecap="round" fill="none" filter="url(#floss)">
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
    color: '#d6bc94',
    // Heart-shaped reindeer head with felt antlers and a big red nose.
    draw: (c, uid) => {
      const head = fat(RUDOLPH_HEAD, 2)
      return (
        <>
          {[1, -1].map((m) => (
            <g key={m} transform={m === 1 ? undefined : 'translate(100 0) scale(-1 1)'}>
              <Piece>
                <path d="M39 38 Q30 26 30 8 M31 20 Q22 18 16 9 M33 28 Q24 28 16 24" fill="none" stroke={DARK_BROWN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
              </Piece>
              <Run d="M37 34 Q31 24 31 11" c="#c9a989" w="1.1" />
              <Piece>
                <ellipse cx="20" cy="50" rx="12" ry="6.5" transform="rotate(-24 20 50)" fill={c} />
              </Piece>
              <ellipse cx="21" cy="50" rx="6.5" ry="3" transform="rotate(-24 21 50)" fill="#f4dcc8" />
            </g>
          ))}
          <Piece>{fill(head, c)}</Piece>
          <Edge id={`e${uid}`} shape={head} c={flossFor(c)} />
          <Eyes pts={[[41, 57], [59, 57]]} r={3} />
          <Blush pts={[[33, 67], [67, 67]]} rx={4.5} ry={2.8} />
          <Piece>
            <circle cx="50" cy="76" r="9.5" fill="#d23c3a" />
          </Piece>
          <Line d="M46 72 Q47.5 70.5 50 70.5" c="#fff" w="1.6" />
        </>
      )
    },
  },
  gingerbread: {
    name: '진저브레드',
    group: 'christmas',
    color: '#c4824a',
    draw: (c, uid) => {
      // One outline for the whole figure, so the edge stitches run cleanly
      // round the armpits and between the legs.
      const man = fat(
        'M50 6 C59 6 66 13 66 22 C66 28 63 33 59 36 L80 37 C86 37 90 41 90 45.5 C90 50 86 54 80 54 L68 54 C68 60 68 64 69 68 L74 85 C76 91 70 95 65 93 C62 92 60 89 59 87 L52 74 C51 72 49 72 48 74 L41 87 C40 89 38 92 35 93 C30 95 24 91 26 85 L31 68 C32 64 32 60 32 54 L20 54 C14 54 10 50 10 45.5 C10 41 14 37 20 37 L41 36 C37 33 34 28 34 22 C34 13 41 6 50 6 Z',
        3,
      )
      return (
        <>
          {fill(man, c)}
          <Edge id={`e${uid}`} shape={man} c="#f1dfc4" gap={5.4} />
          <Line d="M20 39.5 L17 42 L20 44.5 L17 47 L20 49.5 L17 52 M80 39.5 L83 42 L80 44.5 L83 47 L80 49.5 L83 52" c="#fff" w="1.9" />
          <Line d="M27 82 L30 86 L33 83 L36 87 L39 84 M73 82 L70 86 L67 83 L64 87 L61 84" c="#fff" w="1.9" />
          <Eyes pts={[[44, 19], [56, 19]]} r={2.7} />
          <Blush pts={[[39, 26], [61, 26]]} rx={3.6} ry={2.4} />
          <Line d="M45 27 Q50 31 55 27" c={INK} w="1.6" />
          <Piece>
            <circle cx="50" cy="45" r="4" fill={BERRY_RED} />
            <circle cx="50" cy="58" r="4" fill="#3d7a55" />
          </Piece>
          <Line d="M48.4 43.4 L51.6 46.6 M51.6 43.4 L48.4 46.6 M48.4 56.4 L51.6 59.6 M51.6 56.4 L48.4 59.6" c={FLOSS} w="1" />
        </>
      )
    },
  },
  wreath: {
    name: '리스',
    group: 'christmas',
    color: '#2f6b4f',
    // Scalloped felt wreath with star stitches, red knots and a bow on top.
    draw: (c, uid) => {
      const ring = (p) => (
        <g fillRule="evenodd" {...p}>
          <path d={`${scallop(50, 54, 34, 14, 8.5)} ${circlePath(50, 54, 16)}`} />
        </g>
      )
      const deco = Array.from({ length: 10 }, (_, i) => {
        const a = ((i * 36 + 18) * Math.PI) / 180
        return [50 + 25 * Math.cos(a), 54 + 25 * Math.sin(a)]
      })
      return (
        <>
          {fill(ring, c)}
          <Edge id={`e${uid}`} shape={ring} c={FLOSS} />
          <Stars pts={deco.filter((_, i) => i % 2 === 0 && i !== 6)} c={GOLD} r={3.4} w={1.3} />
          <Knots pts={deco.filter((_, i) => i % 2 === 1)} c={BERRY_RED} r={2.6} />
          <FeltBow c={BERRY_RED} cx={50} cy={22} k={0.42} />
        </>
      )
    },
  },
  santaHat: {
    name: '산타 모자',
    group: 'christmas',
    color: '#c8403f',
    draw: (c, uid) => {
      const hat = fat(FLOPPY_HAT, 3)
      return (
        <>
          {fill(hat, c)}
          <Edge id={`e${uid}`} shape={hat} c={FLOSS} />
          <Stars pts={[[38, 50], [56, 30, 3], [52, 56, 2.6], [30, 64, 2.4]]} />
          <Piece>
            <circle cx="82" cy="48" r="11" fill={CREAM} />
          </Piece>
          <Knots pts={[[78, 45, '#fff'], [85, 44, '#fff'], [82, 51, '#fff'], [77, 51, '#fff'], [87, 50, '#fff']]} r={1.6} />
          <Piece>
            <rect x="6" y="67" width="88" height="24" rx="12" fill={CREAM} />
          </Piece>
          <Run c={tone(CREAM)}>
            <rect x="11.5" y="72.5" width="77" height="13" rx="6.5" />
          </Run>
        </>
      )
    },
  },
  mug: {
    name: '머그컵',
    group: 'christmas',
    color: '#c8403f',
    draw: (c, uid) => {
      const body = (p) => <rect x="16" y="40" width="56" height="52" rx="10" {...p} />
      return (
        <>
          <Piece>
            <path d="M70 52 Q88 52 88 64 Q88 78 70 76" fill="none" stroke={c} strokeWidth="10" strokeLinecap="round" />
          </Piece>
          <Piece>
            <g fill={CREAM}>
              <circle cx="30" cy="40" r="10" />
              <circle cx="45" cy="34" r="12" />
              <circle cx="60" cy="39" r="10" />
            </g>
          </Piece>
          <Run d="M36 36 Q45 28 54 35" c={tone(CREAM)} w="1.2" />
          {fill(body, c)}
          <Edge id={`e${uid}`} shape={body} c={FLOSS} />
          <Piece>
            <path d={HEART} transform={heartAt(44, 66, 0.27)} fill={CREAM} />
          </Piece>
          <Run c={tone(CREAM)} w="1.1" dash="1.6 2">
            <path d={HEART} transform={heartAt(44, 66, 0.19)} />
          </Run>
          <Line d="M34 26 Q30 20 34 14 Q38 8 34 2 M52 22 Q48 16 52 10" c="#e3d7c7" w="2.4" />
        </>
      )
    },
  },
}
