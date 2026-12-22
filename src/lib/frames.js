import polaroid from '../assets/frames/polaroid.webp'
import fourcutWhite from '../assets/frames/fourcut-white.webp'
import fourcutSky from '../assets/frames/fourcut-sky.webp'

// Photo frames the user places on a page like a sticker, with photos inside.
// Each frame is a picture with see-through windows; w/h are the picture's
// pixel size and `holes` are the windows in those pixels, one photo each.
// The photos are drawn under the picture, filling their windows.
// The pictures are the user's Gemini images (project files frames/), green screen removed.
export const FRAMES = {
  polaroid: { name: '폴라로이드', src: polaroid, w: 632, h: 769, holes: [{ x: 42, y: 46, w: 547, h: 560 }] },
  'fourcut-white': {
    name: '네컷 하양',
    src: fourcutWhite,
    w: 368,
    h: 1071,
    holes: [
      { x: 67, y: 75, w: 234, h: 178 },
      { x: 67, y: 298, w: 234, h: 181 },
      { x: 67, y: 519, w: 234, h: 177 },
      { x: 67, y: 739, w: 234, h: 183 },
    ],
  },
}

// Picture from Gemini, green removed, recoloured to #d2eefc and light evened out
// top to bottom.
FRAMES['fourcut-sky'] = {
  name: '네컷 연하늘',
  src: fourcutSky,
  w: 378,
  h: 1123,
  holes: [
    { x: 61, y: 66, w: 256, h: 193 },
    { x: 62, y: 301, w: 254, h: 194 },
    { x: 63, y: 533, w: 253, h: 194 },
    { x: 62, y: 766, w: 255, h: 195 },
  ],
}

export const FRAME_KEYS = Object.keys(FRAMES)
