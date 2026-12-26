import { FRAMES } from './frames.js'
import { TAPES } from './tapes.js'

export const newId = () => crypto.randomUUID()

export function newPage(layout = 'none') {
  return {
    id: newId(),
    layout,
    bg: { color: '#fbf8f2', pattern: 'none' },
    photos: [],
    items: [],
  }
}

export function newLabel(text = '1월 3일 롯데월드!', color = '#fffdf8') {
  const h = 9
  return { id: newId(), type: 'label', text, color, h, w: labelWidth(text, h), x: 30, y: 78, rot: -3 }
}

export function newSticker(kind, color) {
  return { id: newId(), type: 'sticker', kind, color, x: 41, y: 41, w: 18, h: 18, rot: 0 }
}

// A strip of tape (lace trim) to lay along a frame's edge; its length is changed on its own.
export function newTape(kind = 'laceScallop') {
  const h = 23 * (TAPES[kind]?.thick ?? 0.13)
  return { id: newId(), type: 'tape', kind, x: 30, y: 50 - h / 2, w: 40, h, rot: 0 }
}

// Four tapes laid straight under the edges of a placed photo frame, most of each showing
// outside the frame; each runs on a little past the corners so they cross there. Each is
// turned so the trim's outer edge faces away from the frame.
export function tapesAround(frame, kind = 'laceScallop') {
  const t = Math.min(frame.w, frame.h) * (TAPES[kind]?.thick ?? 0.13)
  const o = t * 0.2 // how far each tape's middle lies outside the frame's edge
  const a = ((frame.rot || 0) * Math.PI) / 180
  const cx = frame.x + frame.w / 2
  const cy = frame.y + frame.h / 2
  const tape = (ox, oy, len, turn) => {
    const x = cx + ox * Math.cos(a) - oy * Math.sin(a)
    const y = cy + ox * Math.sin(a) + oy * Math.cos(a)
    return { ...newTape(kind), x: x - len / 2, y: y - t / 2, w: len, h: t, rot: (frame.rot || 0) + turn }
  }
  return [
    tape(0, -frame.h / 2 - o, frame.w + t + 2 * o, 0),
    tape(0, frame.h / 2 + o, frame.w + t + 2 * o, 180),
    tape(-frame.w / 2 - o, 0, frame.h + t + 2 * o, -90),
    tape(frame.w / 2 + o, 0, frame.h + t + 2 * o, 90),
  ]
}

// A photo frame placed like a sticker; the photo goes in afterwards.
export function newPhotoFrame(frame = 'polaroid') {
  const f = FRAMES[frame]
  // Tall strips start narrower so they fit on the page; wide film strips start wider.
  const w = f.h > f.w * 1.6 ? 26 : f.w > f.h * 1.6 ? 60 : 40
  const h = (w * f.h) / f.w
  return { id: newId(), type: 'photo', frame, photos: [], crops: [], x: 50 - w / 2, y: Math.max(4, 50 - h / 2 - 8), w, h, rot: -3 }
}

// Photos a page uses: old fixed frames and placed photo frames.
export function pagePhotos(page) {
  return [...(page.photos ?? []), ...page.items.filter((it) => it.type === 'photo').flatMap((it) => it.photos ?? [])].filter(Boolean)
}

// Copy of a page with every photo address passed through fn (both kinds of frames).
export function mapPhotos(page, fn) {
  const map = (photos) => photos?.map((url) => url && fn(url))
  return {
    ...page,
    photos: map(page.photos),
    items: page.items?.map((it) => (it.type === 'photo' ? { ...it, photos: map(it.photos) } : it)),
  }
}

// Rough label width (in % of page) that fits the text at height h.
export function labelWidth(text, h) {
  let units = 0
  for (const ch of text) units += ch.charCodeAt(0) < 0x1100 ? 0.58 : 1
  return Math.min(95, Math.max(10, units * h * 0.42 + h * 0.9))
}

export function newBook() {
  const cover = {
    ...newPage('cover'),
    bg: { color: '#c8403f', pattern: 'snow' },
    items: [
      { ...newLabel('우리의 크리스마스', '#fffdf8'), x: 14, y: 40, h: 14, w: 72, rot: -2 },
      { ...newSticker('tree', '#2f6b4f'), x: 8, y: 66, w: 26, h: 26 },
      { ...newSticker('gift', '#e9b949'), x: 68, y: 70, w: 22, h: 22, rot: 8 },
      { ...newSticker('star', '#e9b949'), x: 70, y: 8, w: 18, h: 18, rot: 12 },
    ],
  }
  const first = { ...newPage(), items: [newPhotoFrame(), newLabel()] }
  return { id: 'local', title: '우리의 펠트북', pages: [cover, first] }
}

// Copy of an array with one index set (photos and crops are stored per window).
export function withIndex(arr, i, value) {
  const next = [...(arr ?? [])]
  next[i] = value
  return next
}
