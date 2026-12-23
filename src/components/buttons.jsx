// Plastic sewing buttons. The light, gloss, holes, thread fibres and shadow
// come from a 3D render of each button (project files buttons/render/),
// kept as one see-through picture of black shade and white light
// (assets/buttons/<kind>.webp). It lies over plain vector shapes: the button
// in the picked colour or print, and the thread in its own colour, so both
// stay free to change. The shapes, holes and thread outlines here must match
// the render: change them there too (shapes.py) and render again.
import { HEART, starPath } from './feltStickers.jsx'
import { BUTTON_THREADS } from './buttonThreads.js'

const LIGHT = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/buttons/*.webp', { eager: true, import: 'default' }))
    .map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]),
)
const PAD = 6 // the picture reaches this far past the sticker box, for the shadow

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

const circles = (list) => list.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} />)

const FOUR_HOLES = [
  [42.5, 42.5],
  [57.5, 42.5],
  [42.5, 57.5],
  [57.5, 57.5],
]

const BUTTON_SHAPES = {
  button: {
    name: '단추',
    color: '#ef8a7a',
    shape: <circle cx="50" cy="50" r="44" />,
    holes: FOUR_HOLES,
    holeR: 4.8,
  },
  btnHeart: {
    name: '하트 단추',
    color: '#f4b6c2',
    shape: <path d={HEART} />,
    holes: [
      [43, 47],
      [57, 47],
    ],
    holeR: 4.4,
  },
  btnFlower: {
    name: '꽃 단추',
    color: '#f8e08e',
    shape: circles([
      ...[0, 1, 2, 3, 4].map((i) => {
        const a = (Math.PI * 2 * i) / 5 - Math.PI / 2
        return [50 + 25 * Math.cos(a), 51 + 25 * Math.sin(a), 20]
      }),
      [50, 51, 27],
    ]),
    holes: [
      [44, 45],
      [56, 45],
      [44, 57],
      [56, 57],
    ],
    holeR: 3.9,
  },
  btnStar: {
    name: '별 단추',
    color: '#a9cfea',
    shape: <path d={starPath(50, 54, 40, 21)} strokeWidth="10" strokeLinejoin="round" />,
    holes: [
      [44, 54],
      [56, 54],
    ],
    holeR: 3.8,
  },
  btnSquare: {
    name: '네모 단추',
    color: '#f9c9a4',
    shape: (
      <>
        <rect x="13" y="13" width="74" height="74" rx="8" />
        {circles([0, 1, 2, 3, 4, 5].flatMap((i) => [[20 + i * 12, 13, 5], [20 + i * 12, 87, 5], [13, 20 + i * 12, 5], [87, 20 + i * 12, 5]]))}
      </>
    ),
    holes: FOUR_HOLES,
    holeR: 4.6,
  },
  btnBear: {
    name: '곰돌이 단추',
    color: '#c99a6e',
    shape: circles([
      [24, 27, 14],
      [76, 27, 14],
      [50, 56, 36],
    ]),
    holes: [
      [43, 58],
      [57, 58],
    ],
    holeR: 4.4,
  },
  btnClover: {
    name: '클로버 단추',
    color: '#8fc98a',
    shape: circles([
      [33, 33, 20],
      [67, 33, 20],
      [33, 67, 20],
      [67, 67, 20],
      [50, 50, 18],
    ]),
    holes: [
      [45, 45],
      [55, 45],
      [45, 55],
      [55, 55],
    ],
    holeR: 3.4,
  },
}

function PlasticButton({ kind, c, uid, thread, pattern }) {
  const { shape, holes, holeR } = BUTTON_SHAPES[kind]
  const patterned = Boolean(pattern && pattern !== 'none')
  const fill = patterned ? `url(#pat${uid})` : c
  return (
    <>
      <defs>
        {patterned && <ButtonPattern id={`pat${uid}`} kind={pattern} c={c} />}
        <mask id={`holes${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <rect width="100" height="100" fill="#fff" />
          {circles(holes.map(([x, y]) => [x, y, holeR]))}
        </mask>
      </defs>
      <g fill={fill} stroke={fill} strokeWidth="0" mask={`url(#holes${uid})`}>{shape}</g>
      <path d={BUTTON_THREADS[kind]} fill={thread} fillRule="evenodd" />
      <image href={LIGHT[kind]} x={-PAD} y={-PAD} width={100 + PAD * 2} height={100 + PAD * 2} />
    </>
  )
}

export const BUTTONS = Object.fromEntries(
  Object.entries(BUTTON_SHAPES).map(([kind, { name, color }]) => [
    kind,
    {
      name,
      color,
      felt: false,
      thread: '#fffdf8',
      draw: (c, uid, thread, pattern) => <PlasticButton kind={kind} c={c} uid={uid} thread={thread} pattern={pattern} />,
    },
  ]),
)
