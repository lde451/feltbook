// Felt colours offered in pickers.
export const FELT_COLORS = [
  '#c8403f', // red
  '#ef8a7a', // coral
  '#f4b6c2', // pink
  '#f9c9a4', // peach
  '#f8e08e', // yellow
  '#e9b949', // gold
  '#a8dcc5', // mint
  '#2f6b4f', // green
  '#a9cfea', // sky
  '#2c3e66', // navy
  '#cdb8e8', // lavender
  '#8b5a3c', // brown
  '#f7f0e1', // cream
  '#fffdf8', // white
]

export const PATTERNS = [
  { key: 'none', name: '민무늬' },
  { key: 'snow', name: '눈송이' },
  { key: 'dots', name: '물방울' },
  { key: 'gingham', name: '체크' },
  { key: 'stripe', name: '줄무늬' },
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
