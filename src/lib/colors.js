// One felt palette for every colour picker, grouped by colour family.
// It merges the former colour themes; colours that looked almost the same
// were kept only once. Ready-made theme looks live in templates.js.
export const FELT_COLORS = [
  // reds
  '#c8403f', '#b8283c', '#a8323a', '#6e2430',
  // pinks
  '#f7d6da', '#f4b6c2', '#f2a5a5', '#e88fa3', '#d98880', '#ecc0b6',
  // corals and oranges
  '#ef8a7a', '#f28c6b', '#e08a6b', '#a9553b', '#f9c9a4', '#ffd6a5',
  // yellows and golds
  '#fff1b8', '#f8e08e', '#f7c873', '#e9b949', '#d6a23f', '#c9a063', '#d9b77a',
  // beiges
  '#ead2a8', '#e6d6bc', '#d8bfa5', '#c4a283', '#b7a99a',
  // browns
  '#a47e5f', '#8b5a3c', '#6b4a3a', '#5a3a3a', '#4f3a2e',
  // greens
  '#e2f0cb', '#a8dcc5', '#7fc8a9', '#9cc5a1', '#a9bc9f', '#9fb3a5', '#9db27a', '#556b3a', '#3c8d7a', '#48685a', '#2f6b4f', '#3d5a45',
  // blues
  '#c6def1', '#c9d3dc', '#a9cfea', '#6cb4d9', '#8fa8bd', '#7d93ab', '#2f7fb5', '#4f7b96', '#1f4e79', '#2c3e66', '#2b3a55',
  // purples
  '#f6c6ea', '#dcc8e6', '#cdb8e8',
  // white, cream, charcoal
  '#fffdf8', '#f7f0e1', '#4a4a52',
]

// Page patterns. Older pages may still carry a removed one (dots, gingham,
// stripe); they show as plain felt.
export const PATTERNS = [
  { key: 'none', name: '민무늬' },
  { key: 'snow', name: '눈송이' },
]

// Text colour that stays readable on a given felt colour.
export function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const lum = 0.299 * r + 0.587 * g + 0.114 * b
  return lum < 150 ? '#fffdf8' : '#3b2f2a'
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// The key of the tone (`{ key: hex }`) closest to a colour.
export function nearestTone(tones, hex) {
  const c = rgb(hex)
  const distance = (tone) => rgb(tones[tone]).reduce((sum, v, i) => sum + (v - c[i]) ** 2, 0)
  return Object.keys(tones).reduce((a, b) => (distance(b) < distance(a) ? b : a))
}
