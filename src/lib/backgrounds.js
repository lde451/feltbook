import snow from '../assets/patterns/snow.webp'
import stitchDark from '../assets/patterns/page-stitch.webp'
import stitchPale from '../assets/patterns/page-stitch-soft.webp'

// The small set of felt colours a page background can use.
// Each one can have a real felt photo (a Gemini-made texture) in
// src/assets/backgrounds/<key>.(webp|jpg|jpeg|png). Drop a file there with the
// matching name and the next build uses it; until then the page shows the
// flat colour with the fine noise texture, as before.
export const BACKGROUNDS = [
  { key: 'red', name: '빨강', color: '#c8403f' },
  { key: 'green', name: '초록', color: '#2f6b4f' },
  { key: 'black', name: '검정', color: '#2e2b2c' },
  { key: 'purewhite', name: '하양', color: '#ffffff' },
  { key: 'white', name: '크림', color: '#fbf8f2' },
  { key: 'yellow', name: '연노랑', color: '#f9e8a6' },
  { key: 'pink', name: '연핑크', color: '#f6c8d0' },
  { key: 'sky', name: '연하늘', color: '#bcdcf0' },
  { key: 'navy', name: '남색', color: '#45598a' },
]

const files = import.meta.glob('../assets/backgrounds/*.{webp,jpg,jpeg,png}', {
  eager: true,
  query: '?url',
  import: 'default',
})

const byKey = {}
for (const [path, url] of Object.entries(files)) {
  const key = path.split('/').pop().replace(/\.[^.]+$/, '')
  byKey[key] = url
}

const byColor = {}
for (const bg of BACKGROUNDS) {
  if (byKey[bg.key]) byColor[bg.color.toLowerCase()] = byKey[bg.key]
}

// URL of the felt photo for a page colour, or null when there is none
// (colour not in the set, e.g. older pages, or its image not added yet).
// The image is a seamless square tile; draw it one tile per page width.
export function bgTexture(color) {
  return (color && byColor[color.toLowerCase()]) || null
}

// See-through picture laid over the felt for a page pattern (white wool motifs
// with their own shadows, so it works on every colour), or null for plain felt.
// Drawn one tile per page width, like the felt photo.
const PATTERN_IMAGES = { snow }
export function bgPattern(key) {
  return PATTERN_IMAGES[key] ?? null
}

// See-through picture of the real thread sewn round the edge of a page. The
// thread is the same on every felt; pale felts get a lighter shadow under it.
export function bgStitch(color) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  return 0.3 * r + 0.59 * g + 0.11 * b > 170 ? stitchPale : stitchDark
}
