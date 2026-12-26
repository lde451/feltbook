import laceScallop from '../assets/tapes/lace-scallop.webp'
import tulleStar from '../assets/tapes/tulle-star.webp'
import tulleStarburst from '../assets/tapes/tulle-starburst.webp'
import laceZigzag from '../assets/tapes/lace-zigzag.webp'

// Tapes laid along the edges of a photo frame, like trim cut to length and glued under
// it. The picture is one repeat of the trim (w×h px, running sideways); the tape repeats it
// along its length and its ends are simply cut off. The tape keeps its thickness when its
// length is changed with the stretch handle. The top of the picture is the trim's outer
// edge (the side that shows outside a frame). thick: thickness around a frame, as a share
// of the frame's shorter side. The tulle ones are see-through.
export const TAPES = {
  laceScallop: { name: '물결 레이스', src: laceScallop, w: 580, h: 190, thick: 0.11 },
  tulleStar: { name: '별 자수 망사', src: tulleStar, w: 671, h: 372, thick: 0.17 },
  tulleStarburst: { name: '별꽃 자수 망사', src: tulleStarburst, w: 190, h: 454, thick: 0.17 },
  laceZigzag: { name: '지그재그 뜨개', src: laceZigzag, w: 501, h: 291, thick: 0.13 },
}
export const TAPE_KEYS = Object.keys(TAPES)
