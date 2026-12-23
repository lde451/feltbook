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
import fourcutNavy from '../assets/frames/fourcut-navy.webp'
import fourcutLightPink from '../assets/frames/fourcut-lightpink.webp'
import fourcutLightYellow from '../assets/frames/fourcut-lightyellow.webp'
import fourcutYellow from '../assets/frames/fourcut-yellow.webp'
import stripNavy from '../assets/frames/strip-navy.webp'
import stripLightPink from '../assets/frames/strip-lightpink.webp'
import stripLightYellow from '../assets/frames/strip-lightyellow.webp'
import stripYellow from '../assets/frames/strip-yellow.webp'
import wideNavy from '../assets/frames/wide-navy.webp'
import wideLightPink from '../assets/frames/wide-lightpink.webp'
import wideLightYellow from '../assets/frames/wide-lightyellow.webp'
import wideYellow from '../assets/frames/wide-yellow.webp'
import printNavy from '../assets/frames/print-navy.webp'
import printLightPink from '../assets/frames/print-lightpink.webp'
import printLightYellow from '../assets/frames/print-lightyellow.webp'
import printYellow from '../assets/frames/print-yellow.webp'
import filmNavy from '../assets/frames/film-navy.webp'
import filmLightPink from '../assets/frames/film-lightpink.webp'
import filmLightYellow from '../assets/frames/film-lightyellow.webp'
import filmYellow from '../assets/frames/film-yellow.webp'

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
FRAMES['fourcut-navy'] = {
  name: '네컷 네이비',
  src: fourcutNavy,
  w: 421,
  h: 1188,
  holes: [
    { x: 68, y: 71, w: 282, h: 210 },
    { x: 69, y: 321, w: 281, h: 212 },
    { x: 69, y: 573, w: 281, h: 210 },
    { x: 69, y: 824, w: 281, h: 210 },
  ],
}
FRAMES['fourcut-lightpink'] = {
  name: '네컷 연핑크',
  src: fourcutLightPink,
  w: 465,
  h: 1199,
  holes: [
    { x: 69, y: 71, w: 326, h: 230 },
    { x: 69, y: 348, w: 327, h: 230 },
    { x: 69, y: 624, w: 328, h: 231 },
    { x: 70, y: 900, w: 327, h: 232 },
  ],
}
FRAMES['fourcut-lightyellow'] = {
  name: '네컷 연노랑',
  src: fourcutLightYellow,
  w: 465,
  h: 1199,
  holes: [
    { x: 68, y: 71, w: 327, h: 230 },
    { x: 68, y: 347, w: 328, h: 231 },
    { x: 68, y: 624, w: 328, h: 231 },
    { x: 69, y: 900, w: 327, h: 233 },
  ],
}
FRAMES['fourcut-yellow'] = {
  name: '네컷 진노랑',
  src: fourcutYellow,
  w: 466,
  h: 1199,
  holes: [
    { x: 69, y: 71, w: 326, h: 230 },
    { x: 69, y: 348, w: 328, h: 230 },
    { x: 69, y: 624, w: 328, h: 230 },
    { x: 70, y: 900, w: 327, h: 232 },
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
FRAMES['strip-navy'] = {
  name: '스트립 네이비',
  src: stripNavy,
  w: 464,
  h: 1199,
  holes: [
    { x: 68, y: 70, w: 328, h: 1064 },
  ],
}
FRAMES['strip-lightpink'] = {
  name: '스트립 연핑크',
  src: stripLightPink,
  w: 466,
  h: 1200,
  holes: [
    { x: 69, y: 72, w: 327, h: 1062 },
  ],
}
FRAMES['strip-lightyellow'] = {
  name: '스트립 연노랑',
  src: stripLightYellow,
  w: 466,
  h: 1199,
  holes: [
    { x: 69, y: 71, w: 328, h: 1062 },
  ],
}
FRAMES['strip-yellow'] = {
  name: '스트립 진노랑',
  src: stripYellow,
  w: 466,
  h: 1199,
  holes: [
    { x: 69, y: 71, w: 328, h: 1061 },
  ],
}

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
FRAMES['wide-navy'] = {
  name: '와이드 4컷 네이비',
  src: wideNavy,
  w: 588,
  h: 879,
  holes: [
    { x: 68, y: 71, w: 200, h: 342 },
    { x: 320, y: 71, w: 199, h: 342 },
    { x: 69, y: 467, w: 199, h: 342 },
    { x: 320, y: 467, w: 199, h: 341 },
  ],
}
FRAMES['wide-lightpink'] = {
  name: '와이드 4컷 연핑크',
  src: wideLightPink,
  w: 590,
  h: 880,
  holes: [
    { x: 70, y: 73, w: 198, h: 341 },
    { x: 321, y: 72, w: 198, h: 341 },
    { x: 70, y: 469, w: 199, h: 340 },
    { x: 321, y: 468, w: 199, h: 340 },
  ],
}
FRAMES['wide-lightyellow'] = {
  name: '와이드 4컷 연노랑',
  src: wideLightYellow,
  w: 588,
  h: 879,
  holes: [
    { x: 69, y: 72, w: 199, h: 341 },
    { x: 320, y: 71, w: 198, h: 341 },
    { x: 69, y: 467, w: 199, h: 341 },
    { x: 320, y: 467, w: 199, h: 341 },
  ],
}
FRAMES['wide-yellow'] = {
  name: '와이드 4컷 진노랑',
  src: wideYellow,
  w: 590,
  h: 878,
  holes: [
    { x: 70, y: 72, w: 198, h: 340 },
    { x: 321, y: 71, w: 198, h: 341 },
    { x: 70, y: 467, w: 199, h: 341 },
    { x: 321, y: 467, w: 199, h: 340 },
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
FRAMES['print-navy'] = {
  name: '큰 인화지 네이비',
  src: printNavy,
  w: 588,
  h: 878,
  holes: [
    { x: 69, y: 71, w: 450, h: 738 },
  ],
}
FRAMES['print-lightpink'] = {
  name: '큰 인화지 연핑크',
  src: printLightPink,
  w: 590,
  h: 880,
  holes: [
    { x: 70, y: 72, w: 450, h: 737 },
  ],
}
FRAMES['print-lightyellow'] = {
  name: '큰 인화지 연노랑',
  src: printLightYellow,
  w: 590,
  h: 879,
  holes: [
    { x: 70, y: 72, w: 450, h: 738 },
  ],
}
FRAMES['print-yellow'] = {
  name: '큰 인화지 진노랑',
  src: printYellow,
  w: 590,
  h: 880,
  holes: [
    { x: 70, y: 73, w: 449, h: 737 },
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
FRAMES['film-navy'] = {
  name: '필름 네이비',
  src: filmNavy,
  w: 991,
  h: 461,
  holes: [
    { x: 70, y: 69, w: 855, h: 324 },
  ],
}
FRAMES['film-lightpink'] = {
  name: '필름 연핑크',
  src: filmLightPink,
  w: 993,
  h: 462,
  holes: [
    { x: 71, y: 69, w: 853, h: 324 },
  ],
}
FRAMES['film-lightyellow'] = {
  name: '필름 연노랑',
  src: filmLightYellow,
  w: 992,
  h: 461,
  holes: [
    { x: 71, y: 69, w: 855, h: 324 },
  ],
}
FRAMES['film-yellow'] = {
  name: '필름 진노랑',
  src: filmYellow,
  w: 993,
  h: 462,
  holes: [
    { x: 72, y: 69, w: 852, h: 324 },
  ],
}

export const FRAME_KEYS = Object.keys(FRAMES)
