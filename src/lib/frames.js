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
// Same picture as 네컷 하양, recoloured to #d2eefc (Gemini's own blue came out
// with a rough texture), so it shares the windows.
FRAMES['fourcut-sky'] = { ...FRAMES['fourcut-white'], name: '네컷 연하늘', src: fourcutSky }

export const FRAME_KEYS = Object.keys(FRAMES)
