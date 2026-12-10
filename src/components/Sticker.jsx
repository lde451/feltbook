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
const shrink = (s = 0.84, cx = 50, cy = 50) =>
  `translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`

function starPath(cx, cy, R, r, n = 5) {
  const pts = []
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R
    const a = (Math.PI / n) * i - Math.PI / 2
    pts.push(`${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`)
  }
  return `M${pts.join(' L')} Z`
}

const HEART = 'M50 88 C20 66 8 50 8 32 C8 18 18 10 30 10 C40 10 46 16 50 24 C54 16 60 10 70 10 C82 10 92 18 92 32 C92 50 80 66 50 88 Z'
const TREE = 'M50 4 L76 36 H63 L84 62 H67 L90 86 H10 L33 62 H16 L37 36 H24 Z'
const STOCKING = 'M32 18 H66 V52 Q66 62 74 66 L84 72 Q96 82 86 92 Q78 98 64 92 L38 80 Q26 74 28 62 L32 52 Z'
const MITTEN = 'M30 84 V44 Q30 14 52 14 Q72 14 72 40 V54 L80 45 Q90 39 93 50 Q94 60 84 68 L72 80 V84 Z'
const BELL = 'M50 12 Q57 12 57 19 Q77 25 79 56 L86 76 H14 L21 56 Q23 25 43 19 Q43 12 50 12 Z'
const LEAF = 'M50 52 Q34 28 8 34 Q16 42 12 50 Q22 50 22 60 Q34 54 50 52 Z'

export const STICKERS = {
  tree: {
    name: '트리',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <rect x="43" y="84" width="14" height="12" rx="2" fill="#8b5a3c" />
        <path d={TREE} fill={c} />
        <path d={TREE} transform={shrink(0.82, 50, 52)} {...STITCH} />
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
        <path d={STOCKING} transform={shrink(0.82, 54, 56)} {...STITCH} />
        <rect x="27" y="6" width="44" height="18" rx="5" fill="#fffdf8" />
        <rect x="30" y="9" width="38" height="12" rx="3" {...STITCH} stroke="#c9b8a6" />
      </>
    ),
  },
  candy: {
    name: '지팡이 사탕',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M64 92 V38 A18 18 0 0 0 28 38" fill="none" stroke="#fffdf8" strokeWidth="16" strokeLinecap="round" />
        <path d="M64 92 V38 A18 18 0 0 0 28 38" fill="none" stroke={c} strokeWidth="16" strokeDasharray="7 9" />
        <path d="M64 88 V38 A18 18 0 0 0 28 38" {...STITCH} stroke="#e0d4c4" />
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
        <rect x="19" y="49" width="62" height="38" rx="3" {...STITCH} />
        <rect x="44" y="30" width="12" height="62" fill="#e9b949" />
        <ellipse cx="38" cy="22" rx="13" ry="9" transform="rotate(-20 38 22)" fill="#e9b949" />
        <ellipse cx="62" cy="22" rx="13" ry="9" transform="rotate(20 62 22)" fill="#e9b949" />
        <circle cx="50" cy="27" r="6" fill="#d4a33a" />
      </>
    ),
  },
  bow: {
    name: '리본',
    color: '#c8403f',
    draw: (c) => (
      <>
        <path d="M46 48 L30 90 L40 85 L47 93 L52 52 Z" fill={c} />
        <path d="M54 48 L70 90 L60 85 L53 93 L48 52 Z" fill={c} />
        <ellipse cx="30" cy="38" rx="24" ry="16" transform="rotate(-15 30 38)" fill={c} />
        <ellipse cx="70" cy="38" rx="24" ry="16" transform="rotate(15 70 38)" fill={c} />
        <ellipse cx="30" cy="38" rx="17" ry="10" transform="rotate(-15 30 38)" {...STITCH} />
        <ellipse cx="70" cy="38" rx="17" ry="10" transform="rotate(15 70 38)" {...STITCH} />
        <circle cx="50" cy="42" r="11" fill={c} />
        <circle cx="50" cy="42" r="11" fill="#000" opacity="0.15" />
      </>
    ),
  },
  button: {
    name: '단추',
    color: '#ef8a7a',
    draw: (c) => (
      <>
        <circle cx="50" cy="50" r="42" fill={c} />
        <circle cx="50" cy="50" r="33" {...STITCH} />
        {[
          [40, 40],
          [60, 40],
          [40, 60],
          [60, 60],
        ].map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill="#000" opacity="0.25" />
        ))}
        <path d="M40 40 L60 60 M60 40 L40 60" stroke="#fffdf8" strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  heart: {
    name: '하트',
    color: '#f4b6c2',
    draw: (c) => (
      <>
        <path d={HEART} fill={c} />
        <path d={HEART} transform={shrink(0.8, 50, 46)} {...STITCH} />
      </>
    ),
  },
  mitten: {
    name: '벙어리장갑',
    color: '#2f6b4f',
    draw: (c) => (
      <>
        <path d={MITTEN} fill={c} />
        <path d={MITTEN} transform={shrink(0.8, 56, 48)} {...STITCH} />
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
        <path d={BELL} transform={shrink(0.8, 50, 48)} {...STITCH} />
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
}

export const STICKER_KEYS = Object.keys(STICKERS)

export default function Sticker({ kind, color }) {
  const def = STICKERS[kind]
  if (!def) return null
  return (
    <svg className="sticker" viewBox="0 0 100 100" aria-label={def.name}>
      <g filter="url(#felt)">{def.draw(color ?? def.color)}</g>
    </svg>
  )
}
