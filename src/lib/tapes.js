import laceWhite from '../assets/tapes/lace-white.webp'

// Tapes laid along the edges of a photo frame, like trim cut to length and glued under
// it. The picture is one repeat of the trim (w×h px, running sideways); the tape repeats it
// along its length and its ends are simply cut off. The tape keeps its thickness when its
// length is changed with the stretch handle.
export const TAPES = {
  laceWhite: { name: '레이스 띠', src: laceWhite, w: 631, h: 183 },
}
export const TAPE_KEYS = Object.keys(TAPES)
