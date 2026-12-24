// Colours offered for the one-colour buttons, picked by the user (12/24) from the
// former 62. A button saved in another colour keeps it.
export const FELT_COLORS = [
  // reds
  '#b8283c', '#6e2430',
  // pink, orange, yellow
  '#f4b6c2', '#f28c6b', '#fff1b8',
  // beiges and brown
  '#e6d6bc', '#b7a99a', '#8b5a3c',
  // greens
  '#a8dcc5', '#2f6b4f',
  // blues
  '#a9cfea', '#2f7fb5', '#2c3e66',
  // purples
  '#f6c6ea', '#cdb8e8',
  // white, charcoal
  '#fffdf8', '#4a4a52',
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
