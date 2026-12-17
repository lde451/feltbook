// The small set of felt colours a page background can use.
// Each one can have a real felt photo (a Gemini-made texture) in
// src/assets/backgrounds/<key>.(webp|jpg|jpeg|png). Drop a file there with the
// matching name and the next build uses it; until then the page shows the
// flat colour with the fine noise texture, as before.
export const BACKGROUNDS = [
  { key: 'cream', name: '크림', color: '#f7f0e1' },
  { key: 'butter', name: '버터', color: '#f8e08e' },
  { key: 'pink', name: '연분홍', color: '#f4b6c2' },
  { key: 'red', name: '빨강', color: '#c8403f' },
  { key: 'mint', name: '민트', color: '#a8dcc5' },
  { key: 'green', name: '초록', color: '#2f6b4f' },
  { key: 'sky', name: '하늘', color: '#a9cfea' },
  { key: 'cocoa', name: '코코아', color: '#8b5a3c' },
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
