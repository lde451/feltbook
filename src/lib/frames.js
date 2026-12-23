import polaroid from '../assets/frames/polaroid.webp'
import fourcutWhite from '../assets/frames/fourcut-white.webp'
import fourcutSky from '../assets/frames/fourcut-sky.webp'
import fourcutPink from '../assets/frames/fourcut-pink.webp'
import fourcutBlack from '../assets/frames/fourcut-black.webp'
import stripSky from '../assets/frames/strip-sky.webp'
import stripWhite from '../assets/frames/strip-white.webp'
import stripPink from '../assets/frames/strip-pink.webp'
import stripBlack from '../assets/frames/strip-black.webp'
import wideSky from '../assets/frames/wide-sky.webp'
import wideWhite from '../assets/frames/wide-white.webp'
import widePink from '../assets/frames/wide-pink.webp'
import wideBlack from '../assets/frames/wide-black.webp'
import printSky from '../assets/frames/print-sky.webp'
import printWhite from '../assets/frames/print-white.webp'
import printPink from '../assets/frames/print-pink.webp'
import printBlack from '../assets/frames/print-black.webp'
import filmSky from '../assets/frames/film-sky.webp'
import filmWhite from '../assets/frames/film-white.webp'
import filmPink from '../assets/frames/film-pink.webp'
import filmBlack from '../assets/frames/film-black.webp'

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
    h: 1187,
    holes: [
      { x: 68, y: 70, w: 282, h: 211 },
      { x: 68, y: 320, w: 283, h: 213 },
      { x: 68, y: 572, w: 283, h: 212 },
      { x: 69, y: 823, w: 283, h: 212 },
    ],
  },
}

// Picture from Gemini, green removed, recoloured to #d2eefc and light evened out
// top to bottom.
FRAMES['fourcut-sky'] = {
  name: '네컷 연하늘',
  src: fourcutSky,
  w: 420,
  h: 1187,
  holes: [
    { x: 68, y: 70, w: 283, h: 211 },
    { x: 69, y: 320, w: 282, h: 214 },
    { x: 69, y: 572, w: 282, h: 212 },
    { x: 69, y: 823, w: 283, h: 212 },
  ],
}

// Picture from Gemini (recoloured from 연하늘 there), green removed, light evened out,
// colour brightened to #d6336c.
FRAMES['fourcut-pink'] = {
  name: '네컷 진분홍',
  src: fourcutPink,
  w: 424,
  h: 1191,
  holes: [
    { x: 72, y: 74, w: 278, h: 207 },
    { x: 72, y: 324, w: 278, h: 210 },
    { x: 73, y: 576, w: 277, h: 208 },
    { x: 72, y: 827, w: 279, h: 208 },
  ],
}

// Picture from Gemini (recoloured from 연하늘 there), green removed, light evened out.
FRAMES['fourcut-black'] = {
  name: '네컷 검정',
  src: fourcutBlack,
  w: 421,
  h: 1188,
  holes: [
    { x: 68, y: 71, w: 282, h: 210 },
    { x: 69, y: 321, w: 281, h: 212 },
    { x: 69, y: 573, w: 281, h: 210 },
    { x: 69, y: 824, w: 281, h: 210 },
  ],
}

// One window for a whole photo-booth strip print (window about 1:3.3, so a 1:3 print
// loses a little on the left and right). Gemini picture, green removed, light evened out.
FRAMES['strip-sky'] = {
  name: '스트립 연하늘',
  src: stripSky,
  w: 420,
  h: 1187,
  holes: [{ x: 68, y: 70, w: 283, h: 965 }],
}

FRAMES['strip-white'] = { name: '스트립 하양', src: stripWhite, w: 420, h: 1187, holes: [{ x: 68, y: 70, w: 283, h: 965 }] }
FRAMES['strip-pink'] = { name: '스트립 진분홍', src: stripPink, w: 424, h: 1192, holes: [{ x: 73, y: 74, w: 277, h: 960 }] }
FRAMES['strip-black'] = { name: '스트립 검정', src: stripBlack, w: 421, h: 1188, holes: [{ x: 69, y: 71, w: 281, h: 964 }] }

// Wide 4-cut: 2 by 2 portrait windows, one photo each.
FRAMES['wide-sky'] = {
  name: '와이드 4컷 연하늘',
  src: wideSky,
  w: 588,
  h: 878,
  holes: [
    { x: 68, y: 70, w: 200, h: 343 },
    { x: 319, y: 70, w: 200, h: 343 },
    { x: 68, y: 467, w: 201, h: 342 },
    { x: 320, y: 466, w: 200, h: 342 },
  ],
}

FRAMES['wide-white'] = {
  name: '와이드 4컷 하양',
  src: wideWhite,
  w: 588,
  h: 878,
  holes: [
    { x: 68, y: 71, w: 200, h: 342 },
    { x: 319, y: 70, w: 200, h: 343 },
    { x: 69, y: 467, w: 199, h: 342 },
    { x: 320, y: 466, w: 200, h: 343 },
  ],
}

FRAMES['wide-pink'] = {
  name: '와이드 4컷 진분홍',
  src: widePink,
  w: 592,
  h: 881,
  holes: [
    { x: 72, y: 73, w: 196, h: 339 },
    { x: 323, y: 72, w: 196, h: 340 },
    { x: 72, y: 469, w: 197, h: 339 },
    { x: 323, y: 468, w: 197, h: 339 },
  ],
}

FRAMES['wide-black'] = {
  name: '와이드 4컷 검정',
  src: wideBlack,
  w: 588,
  h: 879,
  holes: [
    { x: 68, y: 71, w: 200, h: 342 },
    { x: 320, y: 71, w: 199, h: 342 },
    { x: 69, y: 467, w: 199, h: 342 },
    { x: 320, y: 467, w: 199, h: 341 },
  ],
}

FRAMES['print-sky'] = {
  name: '큰 인화지 연하늘',
  src: printSky,
  w: 588,
  h: 878,
  holes: [
    { x: 68, y: 70, w: 452, h: 740 },
  ],
}
FRAMES['print-white'] = {
  name: '큰 인화지 하양',
  src: printWhite,
  w: 588,
  h: 878,
  holes: [
    { x: 68, y: 70, w: 452, h: 740 },
  ],
}
FRAMES['print-pink'] = {
  name: '큰 인화지 진분홍',
  src: printPink,
  w: 592,
  h: 881,
  holes: [
    { x: 72, y: 73, w: 448, h: 735 },
  ],
}
FRAMES['print-black'] = {
  name: '큰 인화지 검정',
  src: printBlack,
  w: 588,
  h: 878,
  holes: [
    { x: 69, y: 71, w: 450, h: 738 },
  ],
}
FRAMES['film-sky'] = {
  name: '필름 연하늘',
  src: filmSky,
  w: 990,
  h: 460,
  holes: [
    { x: 69, y: 67, w: 856, h: 326 },
  ],
}
FRAMES['film-white'] = {
  name: '필름 하양',
  src: filmWhite,
  w: 990,
  h: 460,
  holes: [
    { x: 69, y: 67, w: 856, h: 326 },
  ],
}
FRAMES['film-pink'] = {
  name: '필름 진분홍',
  src: filmPink,
  w: 994,
  h: 464,
  holes: [
    { x: 73, y: 71, w: 852, h: 322 },
  ],
}
FRAMES['film-black'] = {
  name: '필름 검정',
  src: filmBlack,
  w: 991,
  h: 461,
  holes: [
    { x: 70, y: 68, w: 854, h: 325 },
  ],
}

export const FRAME_KEYS = Object.keys(FRAMES)
