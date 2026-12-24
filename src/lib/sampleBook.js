import { FRAMES } from './frames.js'
import { labelWidth } from './book.js'

// The book shown on the start page. The "photos" are drawn scenes standing in
// for real ones; swap a scene for an image URL to use a real photo.
const scene = (w, h, body) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}">${body}</svg>`)}`

const dots = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')

const NIGHT = scene(200, 200, `<rect width="200" height="200" fill="#1d2747"/><path d="M0 150h34v-40h30v28h26V92h34v52h28v-30h48v86H0z" fill="#121a33"/>${dots([[44, 122, 2], [54, 134, 2], [100, 106, 2], [112, 120, 2], [100, 134, 2], [168, 130, 2], [182, 144, 2]], '#ffd98a')}<path d="M100 60l44 116H56z" fill="#2c6b4b"/><path d="M100 60l44 116h-44z" fill="#245a3f"/>${dots([[100, 92, 4], [88, 116, 4], [113, 122, 4], [80, 146, 4], [104, 150, 4], [126, 158, 4]], '#ffcf5c')}<path d="M100 42l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z" fill="#ffd76a"/><path d="M0 176h200v24H0z" fill="#e8edf6"/>${dots([[24, 34, 2.4], [52, 62, 2], [150, 30, 2.6], [176, 70, 2], [70, 22, 1.8], [30, 90, 2]], '#fff')}`)
const SNOW = scene(200, 200, `<rect width="200" height="200" fill="#bfdcf0"/><circle cx="150" cy="48" r="18" fill="#fff4d2"/><path d="M0 130q50-44 100-10t100-14v94H0z" fill="#e3eff8"/><path d="M0 158q70-34 200 0v42H0z" fill="#fff"/><circle cx="76" cy="146" r="25" fill="#fff" stroke="#d3e2ee"/><circle cx="76" cy="110" r="17" fill="#fff" stroke="#d3e2ee"/><path d="M61 122q15 9 30 0v7q-15 8-30 0z" fill="#c8403f"/><circle cx="70" cy="107" r="1.8" fill="#333"/><circle cx="82" cy="107" r="1.8" fill="#333"/><path d="M76 112l13 3-13 2z" fill="#e98a3a"/>${dots([[24, 40, 3], [60, 24, 2.4], [108, 60, 3], [180, 96, 2.6], [36, 84, 2.4], [132, 100, 3]], '#fff')}`)
const SEA = scene(200, 200, `<rect width="200" height="200" fill="#f6b48f"/><rect width="200" height="62" fill="#f1907f"/><circle cx="100" cy="112" r="30" fill="#ffe3a3"/><path d="M0 114h200v52H0z" fill="#5b7fa8"/><path d="M80 122h40M74 132h52M86 142h28" stroke="#ffe3a3" stroke-width="3" stroke-linecap="round"/><path d="M0 162q60-12 200 4v34H0z" fill="#e6cba4"/>`)
const CAFE = scene(200, 200, `<rect width="200" height="200" fill="#8a5a3c"/><path d="M22 18h156v96H22z" fill="#f7d9a0"/><path d="M96 18h8v96h-8z" fill="#6e452d"/><path d="M0 138h200v62H0z" fill="#c99a6b"/><path d="M50 112h44v34q0 14-14 14H64q-14 0-14-14z" fill="#fff"/><path d="M94 120q16 0 16 12t-16 12" fill="none" stroke="#fff" stroke-width="6"/><path d="M56 112h32" stroke="#7a4a2e" stroke-width="6"/><path d="M122 140l40-8v26h-40z" fill="#f4b6c2"/><path d="M122 148l40-4" stroke="#fff" stroke-width="5"/><circle cx="146" cy="128" r="6" fill="#c8403f"/>`)

let n = 0
const id = () => `sample-${n++}`
const sticker = (kind, x, y, w, rot = 0) => ({ id: id(), type: 'sticker', kind, x, y, w, h: w, rot })
const label = (text, x, y, h, rot = 0, color = '#fffdf8') => ({ id: id(), type: 'label', text, color, x, y, h, w: labelWidth(text, h), rot })
const photo = (frame, photos, x, y, w, rot = 0) => {
  const f = FRAMES[frame]
  return { id: id(), type: 'photo', frame, photos, crops: [], x, y, w, h: (w * f.h) / f.w, rot }
}
const page = (color, items, layout = 'none') => ({ id: id(), layout, bg: { color, pattern: 'none' }, photos: [], items })

const framed = [
  photo('polaroid', [NIGHT], 9, 13, 44, -5),
  photo('fourcut-white', [SNOW, CAFE, SEA, NIGHT], 62, 6, 28, 4),
]
export const PLAIN_PAGE = page('#f9e8a6', framed)
export const DECORATED_PAGE = page('#f9e8a6', [
  ...framed,
  sticker('bow', 20, 3, 22, -6),
  sticker('rudolph', 5, 66, 28, -6),
  sticker('star', 48, 50, 16, 10),
  sticker('gift', 80, 76, 19, 8),
  label('우리의 첫 크리스마스', 33, 75, 11, -3),
])
// For trying out moving, sizing and turning on the help page.
export const PRACTICE_PAGE = page('#fbf8f2', [
  sticker('rudolph', 33, 34, 36, -8),
  sticker('star', 8, 9, 20, 10),
  label('눈 오던 날', 50, 80, 11, 3, '#f4b6c2'),
])
// Overlapping things, for trying out the layer list on the help page.
export const LAYERS_PAGE = page('#bcdcf0', [
  photo('polaroid', [SNOW], 24, 6, 50, -4),
  sticker('rudolph', 10, 48, 40, -8),
  label('눈 오던 날', 32, 70, 14, 3, '#f4b6c2'),
])
export const COVER = page('#c8403f', [
  label('올해도 고마웠어', 17, 38, 15, -3),
  sticker('tree', 8, 62, 30, -4),
  sticker('gingerbread', 40, 68, 24, 4),
  sticker('snowman', 66, 63, 28, 5),
  sticker('star', 68, 9, 20, 12),
  sticker('snowflake', 12, 9, 17, -8),
], 'cover')

export const SAMPLE_BOOK = [
  COVER,
  { ...DECORATED_PAGE, id: 'sample-inside' },
  page('#bcdcf0', [
    photo('polaroid', [SNOW], 46, 9, 44, 5),
    photo('polaroid', [CAFE], 8, 38, 42, -6),
    sticker('cloud', 9, 9, 26, -4),
    sticker('mug', 70, 66, 24, 6),
    label('눈 오던 날', 32, 85, 10, 2, '#c8403f'),
  ]),
  page('#f6c8d0', [
    photo('polaroid', [SEA], 25, 10, 50, -3),
    sticker('heart', 8, 14, 22, -10),
    sticker('bunny', 66, 60, 30, 5),
    sticker('strawberry', 7, 70, 20, -8),
    label('내년에도 같이 가자', 13, 79, 11, -2),
  ]),
]
