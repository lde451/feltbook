// Plastic sewing buttons, cut from photo-like pictures the user made with Gemini.
// Pictures in assets/buttons/ cover the 100x100 sticker box plus PAD on every
// side and carry the button's soft shadow.
// - One-colour buttons: the outline (buttonShapes.js) is filled with the picked
//   colour or print, and the picture on top holds only its shade and light, so
//   any colour works.
// - Printed buttons (peppermint, apple, mitten, acorn, ...): the picture itself.
import { BUTTON_CHECKS, BUTTON_DOTS, BUTTON_PATHS, BUTTON_STRIPES } from './buttonShapes.js'

const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/buttons/*.webp', { eager: true, import: 'default' }))
    .map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]),
)
const PAD = 6

const BUTTON_PATTERNS = [
  { key: 'none', name: '민무늬' },
  { key: 'gingham', name: '체크' },
  { key: 'dots', name: '물방울' },
  { key: 'stripe', name: '줄무늬' },
]

// Paint that sits well on the button's colour, for the brushed stripes.
function paintOn(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  if (d < 26) return max > 170 ? '#f0b3ae' : '#efd98a' // whites and creams; greys and blacks
  const hue = (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60
  if (hue < 20 || hue >= 320) return '#fff0c9' // reds and pinks
  if (hue < 70) return max > 200 ? '#ef9c8c' : '#f7dfa6' // yellows; browns
  if (hue < 175) return '#fbe7a1' // greens
  if (hue < 255) return max < 140 ? '#9ab8d3' : '#dbe070' // navies; blues
  return '#fbe7a1' // purples
}

// Polka dots fade on deep and dark buttons, where pale dots stand out too much.
function dotOpacity(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const lum = 0.299 * r + 0.587 * g + 0.114 * b
  return Math.min(0.6, Math.max(0.3, 0.3 + (lum - 90) / 200)).toFixed(2)
}

// Gingham to match the print on the apple button: same cell size, softly tinted
// white, half-tone bands, and crossings in a deeper shade of the button's colour.
function Gingham({ id, c }) {
  const rgb = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]
  const t = Math.min(1, Math.max(0, (lum - 110) / 60)) // dark colours are deep enough already
  const deep = rgb.map((v) => v + t * ((v * v) / 255 - v))
  const mix = (k) => `rgb(${deep.map((v, i) => Math.round([255, 252, 250][i] * (1 - k) + v * k)).join(' ')})`
  return (
    <pattern id={id} patternUnits="userSpaceOnUse" x="53.7" y="48.3" width="14.8" height="14.8">
      <rect width="14.8" height="14.8" fill={mix(0.13)} />
      <path d="M0 0H14.8V7.4H7.4V14.8H0Z" fill={mix(0.5)} />
      <rect width="7.4" height="7.4" fill={mix(0.88)} />
    </pattern>
  )
}

function Picture({ kind }) {
  return <image href={PICTURES[kind]} x={-PAD} y={-PAD} width={100 + PAD * 2} height={100 + PAD * 2} />
}

function PlainButton({ kind, c, uid, pattern }) {
  const checked = pattern === 'gingham'
  return (
    <>
      {checked && (
        <defs>
          <Gingham id={`pat${uid}`} c={c} />
        </defs>
      )}
      <path d={BUTTON_PATHS[kind]} fill={checked ? `url(#pat${uid})` : c} fillRule="evenodd" />
      {/* Paler polka dots that run on past the outline, as if the button were cut from a printed sheet. */}
      {pattern === 'dots' && BUTTON_DOTS[kind] && (
        <>
          <clipPath id={`clip${uid}`}>
            <path d={BUTTON_PATHS[kind]} clipRule="evenodd" />
          </clipPath>
          <g clipPath={`url(#clip${uid})`} fill="#fffdf8" opacity={dotOpacity(c)}>
            {BUTTON_DOTS[kind].map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="5" />)}
          </g>
        </>
      )}
      <Picture kind={kind} />
    </>
  )
}

// Stripes brushed across the rim by hand: a separate set of pictures, with the
// bristle marks in the light and shade.
function StripedButton({ kind, c }) {
  const { body, paint } = BUTTON_STRIPES[kind]
  return (
    <>
      <path d={body} fill={c} fillRule="evenodd" />
      <path d={paint} fill={paintOn(c)} fillRule="evenodd" />
      <Picture kind={`${kind}Stripe`} />
    </>
  )
}

// Dots and stripes only come on some shapes; a saved one on any other shape shows as plain.
const patternsFor = (shape) => BUTTON_PATTERNS.filter(({ key }) => (key !== 'dots' || BUTTON_DOTS[shape]) && (key !== 'stripe' || BUTTON_STRIPES[shape]))

// The gingham: resin buttons with checked cloth inside. The picture lies over a
// deep shade of the picked colour and lets it through where the cloth is dyed.
function ResinButton({ kind, c }) {
  return (
    <>
      <path d={BUTTON_CHECKS[kind]} fill={deepen(c)} fillRule="evenodd" />
      <Picture kind={`${kind}Check`} />
    </>
  )
}

// Light colours get a stronger dye, or the checks would barely show.
function deepen(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]
  const t = Math.min(1, Math.max(0, (lum - 110) / 60))
  return `rgb(${rgb.map((v) => Math.round(v + t * ((v * v) / 255 - v))).join(' ')})`
}

const plain = (kind, name, color, shape = kind) => ({
  [kind]: { name, color, felt: false, patterns: patternsFor(shape), draw: (c, uid, thread, pattern) => pattern === 'gingham' && BUTTON_CHECKS[shape] ? <ResinButton kind={shape} c={c} /> : pattern === 'stripe' && BUTTON_STRIPES[shape] ? <StripedButton kind={shape} c={c} /> : <PlainButton kind={shape} c={c} uid={uid} pattern={pattern} /> },
})
const printed = (kind, name) => ({
  [kind]: { name, group: 'button', felt: false, photo: true, draw: () => <Picture kind={kind} /> },
})

export const BUTTONS = {
  ...plain('button', '단추', '#8fbae6'),
  ...plain('btnHeart', '하트 단추', '#f2b9ca'),
  ...plain('btnFlower', '꽃 단추', '#f0e2c8'),
  ...plain('btnStar', '별 단추', '#a5d3bd'),
  ...plain('btnStarPink', '분홍 별 단추', '#f4c9d0', 'btnStar'),
  ...plain('btnStarBlue', '파란 별 단추', '#a9cbea', 'btnStar'),
  ...plain('btnStarYellow', '노란 별 단추', '#fbe7a4', 'btnStar'),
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
  ...printed('btnSnow', '하늘색 눈꽃 단추'),
  ...printed('btnSnowWhite', '하얀 눈꽃 단추'),
  ...printed('btnStocking', '산타 양말 단추'),
}
