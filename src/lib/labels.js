import { nearestTone } from './colors.js'

// Felt name labels cut from pictures the user made with Gemini. Each colour has a
// long strip starting with the left end, and a right end that is laid over it where
// the label stops (assets/labels/<tone>-<strip|end>.webp).
const PICTURES = Object.fromEntries(
  Object.entries(import.meta.glob('../assets/labels/*.webp', { eager: true, import: 'default' }))
    .map(([p, url]) => [p.match(/([^/]+)\.webp$/)[1], url]),
)

const TONES = { white: '#f4f3f1', pink: '#ebb6c0', yellow: '#e5d88e', mint: '#aad3b8', sky: '#8ab9d1', lavender: '#af9cc3', red: '#c0142c', orange: '#f2701f', green: '#3f652b', blue: '#0c5c9c', navy: '#081948', purple: '#592f71' }
export const LABEL_COLORS = Object.values(TONES)

// Labels saved in other colours show in the nearest tone.
export const labelColor = (hex) => TONES[nearestTone(TONES, hex)]
export function labelPictures(hex) {
  const tone = nearestTone(TONES, hex)
  return { strip: PICTURES[`${tone}-strip`], end: PICTURES[`${tone}-end`] }
}
