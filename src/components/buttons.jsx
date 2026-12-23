// Plastic sewing buttons, cut from photo-like pictures the user made with Gemini.
// Pictures in assets/buttons/ cover the 100x100 sticker box plus PAD on every
// side and carry the button's soft shadow.
// - One-colour buttons: the outline (buttonShapes.js) is filled with the picked
//   colour or print, and the picture on top holds only its shade and light, so
//   any colour works.
// - Printed buttons (peppermint, apple, mitten, acorn, ...): the picture itself.
import { BUTTON_DOTS, BUTTON_PATHS } from './buttonShapes.js'

const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/buttons/*.webp', { eager: true, import: 'default' }))
    .map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]),
)
const PAD = 6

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
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" y="-4" width="18" height="18">
      <rect width="18" height="18" fill={c} />
      <rect width="18" height="8" fill="#fffdf8" opacity="0.8" />
    </pattern>
  )
}

function Picture({ kind }) {
  return <image href={PICTURES[kind]} x={-PAD} y={-PAD} width={100 + PAD * 2} height={100 + PAD * 2} />
}

function PlainButton({ kind, c, uid, pattern }) {
  const cloth = pattern === 'gingham' || pattern === 'stripe'
  return (
    <>
      {cloth && (
        <defs>
          <ButtonPattern id={`pat${uid}`} kind={pattern} c={c} />
        </defs>
      )}
      <path d={BUTTON_PATHS[kind]} fill={cloth ? `url(#pat${uid})` : c} fillRule="evenodd" />
      {/* Plump, well-spaced dots in a paler shade of the button, placed so that none runs into a hole. */}
      {pattern === 'dots' && (
        <>
          <clipPath id={`clip${uid}`}>
            <path d={BUTTON_PATHS[kind]} clipRule="evenodd" />
          </clipPath>
          <g clipPath={`url(#clip${uid})`} fill="#fffdf8" opacity="0.6">
            {BUTTON_DOTS[kind].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="5" />)}
          </g>
        </>
      )}
      <Picture kind={kind} />
    </>
  )
}

const plain = (kind, name, color) => ({
  [kind]: { name, color, felt: false, patterns: true, draw: (c, uid, thread, pattern) => <PlainButton kind={kind} c={c} uid={uid} pattern={pattern} /> },
})
const printed = (kind, name) => ({
  [kind]: { name, group: 'button', felt: false, photo: true, draw: () => <Picture kind={kind} /> },
})

export const BUTTONS = {
  ...plain('button', '단추', '#8fbae6'),
  ...plain('btnHeart', '하트 단추', '#f2b9ca'),
  ...plain('btnFlower', '꽃 단추', '#f0e2c8'),
  ...plain('btnStar', '별 단추', '#a5d3bd'),
  ...plain('btnSquare', '네모 단추', '#f6bfa3'),
  ...plain('btnClover', '클로버 단추', '#a3b58a'),
  ...plain('btnBear', '곰돌이 단추', '#b97c45'),
  ...printed('btnMint', '박하사탕 단추'),
  ...printed('btnApple', '체크 사과 단추'),
  ...printed('btnMitten', '벙어리장갑 단추'),
  ...printed('btnAcorn', '도토리 단추'),
  ...printed('btnLeaf', '단풍잎 단추'),
  ...printed('btnStrawberry', '딸기 단추'),
  ...printed('btnMushroom', '버섯 단추'),
}
