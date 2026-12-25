import { FRAMES } from './frames.js'
import { labelWidth } from './book.js'
import booth1 from '../assets/sample/booth1.webp'
import booth2 from '../assets/sample/booth2.webp'
import booth3 from '../assets/sample/booth3.webp'
import booth4 from '../assets/sample/booth4.webp'
import heart from '../assets/sample/heart.webp'
import lying from '../assets/sample/lying.webp'
import sunglasses from '../assets/sample/sunglasses.webp'
import bigWindow from '../assets/sample/window.webp'

// The book shown on the start page and in the help: a copy of one the owner made
// ("Sample_1225"), kept here with its photos so it stays even if that book changes.
let n = 0
const id = () => `sample-${n++}`
const sticker = (kind, x, y, w, rot = 0, look) => ({ id: id(), type: 'sticker', kind, x, y, w, h: w, rot, ...look })
const label = (text, x, y, h, rot = 0, color = '#fffdf8') => ({ id: id(), type: 'label', text, color, x, y, h, w: labelWidth(text, h), rot })
const photo = (frame, photos, x, y, w, rot = 0, crops = []) => {
  const f = FRAMES[frame]
  return { id: id(), type: 'photo', frame, photos, crops, x, y, w, h: (w * f.h) / f.w, rot }
}
const page = (color, items) => ({ id: id(), layout: 'none', bg: { color, pattern: 'none' }, photos: [], items })

export const COVER = page('#bcdcf0', [
  sticker('snowHouse', 2.7, 58.8, 39.5),
  sticker('tree', 67.1, 62.9, 36.5),
  sticker('snowman', 33.9, 74.7, 23.9),
  sticker('letterM', 4.9, 4.3, 13.9, 0, { color: '#25602b' }),
  sticker('letterE', 15.5, 4, 14.6, 0, { color: '#a8102a' }),
  sticker('letterR', 25.2, 4.1, 14.1, 0, { color: '#25602b' }),
  sticker('letterR', 34.3, 4.2, 13.8, 0, { color: '#a8102a' }),
  sticker('letterY', 42.2, 4.4, 13.7, 0, { color: '#25602b' }),
  sticker('letterC', 1.4, 21.3, 18, 0, { color: '#a8102a' }),
  sticker('letterH', 12.1, 21, 18, 0, { color: '#25602b' }),
  sticker('letterR', 23.9, 21.2, 18, 0, { color: '#a8102a' }),
  sticker('letterI', 31.3, 21.1, 18.8, 0, { color: '#25602b' }),
  sticker('letterS', 39.5, 21.7, 18, 0, { color: '#a8102a' }),
  sticker('letterT', 48.7, 21.4, 18, 0, { color: '#25602b' }),
  sticker('letterM', 60.6, 21, 18, 0, { color: '#a8102a' }),
  sticker('letterA', 72.5, 20.8, 18, 0, { color: '#25602b' }),
  sticker('letterS', 82.5, 20.7, 18, 0, { color: '#a8102a' }),
  sticker('chunkyStarYellow', 76.9, 14, 7.9),
  sticker('santaHat', 52.5, 12.5, 11.7),
  sticker('stitchSparklesCream', 4.2, 43.1, 12.4),
  sticker('santa', 44.5, 46.6, 23.6, -10),
  sticker('rudolph', 62.1, 52.3, 20.4, 12),
  sticker('stitchSparkleCream', 72.8, 44.7, 8.1),
  sticker('stitchSparklesCream', 54.4, 84.1, 11.2),
  sticker('stitchSparkleCream', 39.5, 55.5, 6.1),
])
const framed = [
  photo('fourcut-white', [booth1, booth2, booth3, booth4], 12.6, 6.5, 30.1, -3),
  photo('square-black', [heart], 53.7, 51.2, 40),
]
export const PLAIN_PAGE = page('#c8403f', framed)
export const DECORATED_PAGE = page('#c8403f', [
  ...framed,
  sticker('gift', 51.9, 29.9, 15.5, 16),
  sticker('gingerbread', 34.9, 55.7, 11.8, 9),
  sticker('holly', 13.7, 80.9, 12.9, 22),
  sticker('stitchSparklesCream', 82.9, 44.1, 15),
  sticker('btnStocking', 51.3, 81.1, 12.7, -13),
  sticker('btnHeart', 32.4, 3.7, 9.6, 12, { color: '#fff1b8' }),
  sticker('button', 8.8, 25, 8.8, 25, { color: '#b8283c', pattern: 'dots' }),
  sticker('letter1', 44.1, 6.3, 18, 0, { color: '#25602b' }),
  sticker('letter2', 55.4, 8.6, 18, 0, { color: '#25602b' }),
  sticker('letter2', 69.5, 26.4, 18, 0, { color: '#a8102a' }),
  sticker('letter5', 81.4, 25.3, 18, 0, { color: '#a8102a' }),
  sticker('stitchHeartCream', 75.3, 8.2, 16.5),
])

export const SAMPLE_BOOK = [
  COVER,
  DECORATED_PAGE,
  page('#45598a', [
    photo('landscape-white', [bigWindow], 6.2, 55.7, 45, -3),
    photo('polaroid', [lying], 53.7, 7.4, 37.3, 7, [{ x: 0, y: 70.4, z: 1.27 }]),
    sticker('cometYellow', 44.3, 79, 17.7, -90),
    sticker('chunkyStar', 1.5, 50.3, 13.1),
    sticker('burstStarBlack', 84.1, 4.6, 13.7),
    sticker('letterY', 2.5, 17, 18, -6, { color: '#a8102a' }),
    sticker('letter0', 17.8, 15.2, 18, 0, { color: '#202d4d' }),
    sticker('letterU', 33.3, 21.7, 18, 7, { color: '#5a8fbe' }),
    sticker('letterM', 55.9, 59, 18, 0, { color: '#a8102a' }),
    sticker('letterE', 73.3, 69.4, 18, 0, { color: '#5a8fbe' }),
    sticker('btnMushroom', 82.6, 46, 12, 23),
  ]),
  page('#2e2b2c', [
    photo('print-white', [sunglasses], 11.2, 11.9, 51.1),
    sticker('btnClover', 7.3, 8.6, 14.7, 23, { color: '#2f6b4f' }),
    sticker('button', 49.6, 76.9, 17.5, 29, { color: '#b8283c' }),
    sticker('stitchStarCream', 63.3, 16.8, 18, -23),
    sticker('stitchStarCream', 82.8, 81.8, 12.1, 19),
    sticker('stitchSparklesCream', 80.6, 5.8, 12.3),
    sticker('stitchSparkleCream', 67.8, 44, 11.9),
    sticker('btnStar', 86.1, 34.5, 8.4, 13, { color: '#fffdf8' }),
    sticker('btnStar', 78.7, 52.3, 15.7, -19, { color: '#fbe7a4' }),
    sticker('stitchSparklesCream', 68, 67.4, 10.9, 11),
  ]),
]

// A drawn scene standing in for a photo on the help page's layer list.
const scene = (w, h, body) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}">${body}</svg>`)}`

const dots = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('')

const SNOW = scene(200, 200, `<rect width="200" height="200" fill="#bfdcf0"/><circle cx="150" cy="48" r="18" fill="#fff4d2"/><path d="M0 130q50-44 100-10t100-14v94H0z" fill="#e3eff8"/><path d="M0 158q70-34 200 0v42H0z" fill="#fff"/><circle cx="76" cy="146" r="25" fill="#fff" stroke="#d3e2ee"/><circle cx="76" cy="110" r="17" fill="#fff" stroke="#d3e2ee"/><path d="M61 122q15 9 30 0v7q-15 8-30 0z" fill="#c8403f"/><circle cx="70" cy="107" r="1.8" fill="#333"/><circle cx="82" cy="107" r="1.8" fill="#333"/><path d="M76 112l13 3-13 2z" fill="#e98a3a"/>${dots([[24, 40, 3], [60, 24, 2.4], [108, 60, 3], [180, 96, 2.6], [36, 84, 2.4], [132, 100, 3]], '#fff')}`)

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
