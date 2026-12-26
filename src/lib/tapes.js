import laceWhite from '../assets/tapes/lace-white.webp'
import laceDaisy from '../assets/tapes/lace-daisy.webp'
import laceCrochet from '../assets/tapes/lace-crochet.webp'

// Tapes laid along the edges of a photo frame, like trim cut to length and glued under
// it. The picture is one repeat of the trim (w×h px, running sideways); the tape repeats it
// along its length and its ends are simply cut off. The tape keeps its thickness when its
// length is changed with the stretch handle. The top of the picture is the trim's outer
// edge (the side that shows outside a frame). thick: thickness around a frame, as a share
// of the frame's shorter side.
export const TAPES = {
  laceWhite: { name: '레이스 띠', src: laceWhite, w: 631, h: 183, thick: 0.13 },
  laceDaisy: { name: '데이지 레이스 띠', src: laceDaisy, w: 529, h: 317, thick: 0.19 },
  laceCrochet: { name: '뜨개 물결 띠', src: laceCrochet, w: 644, h: 298, thick: 0.17 },
}
export const TAPE_KEYS = Object.keys(TAPES)
