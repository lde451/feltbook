import { memo, useId } from 'react'

// Stickers. Each draws in a 100×100 box; `color` is the main colour the
// user picks. The felt stickers live in feltStickers.jsx, the plastic sewing
// buttons in buttons.jsx and the felt letters in letters.jsx.
import { CHRISTMAS_A, CHRISTMAS_B, EXTRA_STICKERS, STITCH_STICKERS } from './feltStickers.jsx'
import { BUTTONS } from './buttons.jsx'
import { LETTER_STICKERS } from './letters.jsx'

export const STICKERS = {
  ...CHRISTMAS_A,
  ...BUTTONS,
  ...CHRISTMAS_B,
  ...EXTRA_STICKERS,
  ...STITCH_STICKERS,
  ...LETTER_STICKERS,
}

export const STICKER_KEYS = Object.keys(STICKERS)

// Sections of the sticker panel. Stickers without a group are Christmas
// ones.
export const STICKER_GROUPS = [
  { key: 'christmas', name: '크리스마스' },
  { key: 'shape', name: '모양' },
  { key: 'daily', name: '과일·디저트' },
  { key: 'nature', name: '자연' },
  { key: 'deco', name: '소품' },
  { key: 'friends', name: '동물' },
  { key: 'stitch', name: '스티치' },
  { key: 'letters', name: '글자' },
  { key: 'button', name: '단추' },
]
export const stickerGroup = (kind) => STICKERS[kind].group ?? 'christmas'
// Christmas stickers always keep their own colours (they're drawn from photos).
export const fixedColor = (kind) => !!STICKERS[kind] && (stickerGroup(kind) === 'christmas' || !!STICKERS[kind].photo)

export default memo(function Sticker({ kind, color, thread, pattern, rot }) {
  // Unique suffix for gradient/pattern ids, since many stickers share a page.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const def = STICKERS[kind]
  if (!def) return null
  const body = def.draw((fixedColor(kind) ? null : color) ?? def.color, uid, thread ?? def.thread, pattern, { rot })
  return (
    // Buttons, letters and picture stickers carry a ready-made shadow; only the rest use a live filter.
    <svg className={`sticker${def.photo || def.felt === false ? '' : ' sticker--filtered'}`} viewBox="0 0 100 100" aria-label={def.name}>
      {def.felt === false ? body : <g filter="url(#feltSticker)">{body}</g>}
    </svg>
  )
})
