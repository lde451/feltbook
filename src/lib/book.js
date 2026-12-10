export const newId = () => crypto.randomUUID()

export function newPage(layout = 'single') {
  return {
    id: newId(),
    layout,
    bg: { color: '#a8dcc5', pattern: 'none' },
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
  const first = { ...newPage('single'), items: [newLabel()] }
  return { id: 'local', title: '우리의 펠트북', pages: [cover, first] }
}
