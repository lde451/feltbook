import polaroid from '../assets/frames/polaroid.webp'
import fourcutWhite from '../assets/frames/fourcut-white.webp'
import fourcutSky from '../assets/frames/fourcut-sky.webp'
import fourcutPink from '../assets/frames/fourcut-pink.webp'
import fourcutBlack from '../assets/frames/fourcut-black.webp'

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
    w: 420,
    h: 1188,
    holes: [
      { x: 68, y: 70, w: 283, h: 211 },
      { x: 68, y: 320, w: 282, h: 213 },
      { x: 69, y: 572, w: 282, h: 212 },
      { x: 69, y: 823, w: 282, h: 212 },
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

// 진분홍 is Gemini's picture (green removed, light evened out, colour matched to
// #d6336c). 검정 is the same picture recoloured to #2e2b2c, so it shares the windows.
FRAMES['fourcut-pink'] = {
  name: '네컷 진분홍',
  src: fourcutPink,
  w: 396,
  h: 1162,
  holes: [
    { x: 71, y: 74, w: 251, h: 196 },
    { x: 72, y: 315, w: 250, h: 197 },
    { x: 73, y: 557, w: 250, h: 196 },
    { x: 73, y: 798, w: 251, h: 197 },
  ],
}
FRAMES['fourcut-black'] = { ...FRAMES['fourcut-pink'], name: '네컷 검정', src: fourcutBlack }

export const FRAME_KEYS = Object.keys(FRAMES)
