// Hand-cut felt letters and numbers on a white felt backing, cut from pictures
// the user made with Gemini. Every colour is its own picture
// (assets/letters/<letter>-<tone>.webp), covering the 100x100 sticker box plus PAD
// on every side and carrying the soft shadow.
const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/letters/*.webp', { eager: true, import: 'default' }))
    .map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]),
)
const PAD = 6

const TONES = { red: '#a8102a', pink: '#e28a94', orange: '#ec892a', yellow: '#d9b019', green: '#25602b', blue: '#5a8fbe', navy: '#202d4d', purple: '#83619e' }
export const LETTER_COLORS = Object.values(TONES)

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))

// Books saved before these pictures hold letters in other colours: use the nearest tone.
function nearestTone(hex) {
  const c = rgb(hex)
  const distance = (tone) => rgb(TONES[tone]).reduce((sum, v, i) => sum + (v - c[i]) ** 2, 0)
  return Object.keys(TONES).reduce((a, b) => (distance(b) < distance(a) ? b : a))
}

export const LETTER_STICKERS = Object.fromEntries(
  [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'].map((ch, i) => [
    `letter${ch}`,
    {
      name: ch,
      group: 'letters',
      color: LETTER_COLORS[i % LETTER_COLORS.length],
      colors: LETTER_COLORS,
      felt: false,
      draw: (c) => <image href={PICTURES[`${ch}-${nearestTone(c)}`]} x={-PAD} y={-PAD} width={100 + PAD * 2} height={100 + PAD * 2} />,
    },
  ]),
)
