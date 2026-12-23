import { memo, useId } from 'react'

// Stickers. Each draws in a 100×100 box; `color` is the main colour the
// user picks. The felt stickers live in feltStickers.jsx and the plastic sewing
// buttons in buttons.jsx; this file adds the felt letters.
import { CHRISTMAS_A, CHRISTMAS_B, EXTRA_STICKERS, Run, flossFor } from './feltStickers.jsx'
import { BUTTONS } from './buttons.jsx'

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
  ...BUTTONS,
  ...CHRISTMAS_B,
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
// Christmas stickers always keep their own colours (they're drawn from photos).
export const fixedColor = (kind) => !!STICKERS[kind] && (stickerGroup(kind) === 'christmas' || !!STICKERS[kind].photo)

export default memo(function Sticker({ kind, color, thread, pattern, border }) {
  // Unique suffix for gradient/pattern ids, since many stickers share a page.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const def = STICKERS[kind]
  if (!def) return null
  const body = def.draw((fixedColor(kind) ? null : color) ?? def.color, uid, thread ?? def.thread, pattern, { border })
  return (
    // Buttons and picture stickers carry a ready-made shadow; only the rest use a live filter.
    <svg className={`sticker${def.photo || def.felt === false ? '' : ' sticker--filtered'}`} viewBox="0 0 100 100" aria-label={def.name}>
      {def.felt === false ? body : <g filter="url(#feltSticker)">{body}</g>}
    </svg>
  )
})
