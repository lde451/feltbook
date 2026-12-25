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
import stripNavy from '../assets/frames/strip-navy.webp'
import stripLightPink from '../assets/frames/strip-lightpink.webp'
import stripLightYellow from '../assets/frames/strip-lightyellow.webp'
import wideNavy from '../assets/frames/wide-navy.webp'
import wideLightPink from '../assets/frames/wide-lightpink.webp'
import wideLightYellow from '../assets/frames/wide-lightyellow.webp'
import printNavy from '../assets/frames/print-navy.webp'
import printLightPink from '../assets/frames/print-lightpink.webp'
import printLightYellow from '../assets/frames/print-lightyellow.webp'
import filmNavy from '../assets/frames/film-navy.webp'
import filmLightPink from '../assets/frames/film-lightpink.webp'
import filmLightYellow from '../assets/frames/film-lightyellow.webp'
import squareSky from '../assets/frames/square-sky.webp'
import squareWhite from '../assets/frames/square-white.webp'
import squarePink from '../assets/frames/square-pink.webp'
import squareBlack from '../assets/frames/square-black.webp'
import squareNavy from '../assets/frames/square-navy.webp'
import squareLightPink from '../assets/frames/square-lightpink.webp'
import squareLightYellow from '../assets/frames/square-lightyellow.webp'
import portraitSky from '../assets/frames/portrait-sky.webp'
import portraitWhite from '../assets/frames/portrait-white.webp'
import portraitLightYellow from '../assets/frames/portrait-lightyellow.webp'
import landscapeSky from '../assets/frames/landscape-sky.webp'
import landscapeWhite from '../assets/frames/landscape-white.webp'
import landscapeLightYellow from '../assets/frames/landscape-lightyellow.webp'
import portraitLightPink from '../assets/frames/portrait-lightpink.webp'
import portraitPink from '../assets/frames/portrait-pink.webp'
import portraitBlack from '../assets/frames/portrait-black.webp'
import portraitNavy from '../assets/frames/portrait-navy.webp'
import landscapeLightPink from '../assets/frames/landscape-lightpink.webp'
import landscapePink from '../assets/frames/landscape-pink.webp'
import landscapeBlack from '../assets/frames/landscape-black.webp'
import landscapeNavy from '../assets/frames/landscape-navy.webp'
import heartSky from '../assets/frames/heart-sky.webp'
import heartSkyMask from '../assets/frames/heart-sky-mask.png'
import heartWhite from '../assets/frames/heart-white.webp'
import heartWhiteMask from '../assets/frames/heart-white-mask.png'
import heartPink from '../assets/frames/heart-pink.webp'
import heartPinkMask from '../assets/frames/heart-pink-mask.png'
import heartBlack from '../assets/frames/heart-black.webp'
import heartBlackMask from '../assets/frames/heart-black-mask.png'
import heartNavy from '../assets/frames/heart-navy.webp'
import heartNavyMask from '../assets/frames/heart-navy-mask.png'
import heartLightPink from '../assets/frames/heart-lightpink.webp'
import heartLightPinkMask from '../assets/frames/heart-lightpink-mask.png'
import heartLightYellow from '../assets/frames/heart-lightyellow.webp'
import heartLightYellowMask from '../assets/frames/heart-lightyellow-mask.png'
import circleSky from '../assets/frames/circle-sky.webp'
import circleSkyMask from '../assets/frames/circle-sky-mask.png'
import circleWhite from '../assets/frames/circle-white.webp'
import circleWhiteMask from '../assets/frames/circle-white-mask.png'
import circlePink from '../assets/frames/circle-pink.webp'
import circlePinkMask from '../assets/frames/circle-pink-mask.png'
import circleBlack from '../assets/frames/circle-black.webp'
import circleBlackMask from '../assets/frames/circle-black-mask.png'
import circleNavy from '../assets/frames/circle-navy.webp'
import circleNavyMask from '../assets/frames/circle-navy-mask.png'
import circleLightPink from '../assets/frames/circle-lightpink.webp'
import circleLightPinkMask from '../assets/frames/circle-lightpink-mask.png'
import circleLightYellow from '../assets/frames/circle-lightyellow.webp'
import circleLightYellowMask from '../assets/frames/circle-lightyellow-mask.png'
import starSkyBlack from '../assets/frames/star-sky-black.webp'
import starLemonBrown from '../assets/frames/star-lemon-brown.webp'
import starLightPinkBrown from '../assets/frames/star-lightpink-brown.webp'
import starMintBrown from '../assets/frames/star-mint-brown.webp'
import starLavenderNavy from '../assets/frames/star-lavender-navy.webp'
import starCreamRed from '../assets/frames/star-cream-red.webp'

// Photo frames the user places on a page like a sticker, with photos inside.
// Each frame is a picture with see-through windows; w/h are the picture's
// pixel size and `holes` are the windows in those pixels, one photo each.
// The photos are drawn under the picture, filling their windows.
// The pictures are the user's Gemini images (project files frames/), green screen removed.
export const FRAMES = {
  polaroid: { name: '폴라로이드', src: polaroid, w: 632, h: 769, holes: [{ x: 42, y: 46, w: 547, h: 560 }] },
  'fourcut-white': {
    name: '4컷 하양',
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
  name: '4컷 연하늘',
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
  name: '4컷 진분홍',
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
  name: '4컷 검정',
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
  name: '4컷 네이비',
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
  name: '4컷 연핑크',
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
  name: '4컷 연노랑',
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
FRAMES['heart-sky'] = {
  name: '하트 연하늘',
  src: heartSky,
  w: 680,
  h: 617,
  holes: [
    { x: 80, y: 80, w: 521, h: 449, mask: heartSkyMask },
  ],
}
FRAMES['heart-white'] = {
  name: '하트 하양',
  src: heartWhite,
  w: 682,
  h: 619,
  holes: [
    { x: 81, y: 81, w: 520, h: 449, mask: heartWhiteMask },
  ],
}
FRAMES['heart-pink'] = {
  name: '하트 진분홍',
  src: heartPink,
  w: 683,
  h: 620,
  holes: [
    { x: 83, y: 82, w: 518, h: 447, mask: heartPinkMask },
  ],
}
FRAMES['heart-black'] = {
  name: '하트 검정',
  src: heartBlack,
  w: 680,
  h: 619,
  holes: [
    { x: 80, y: 81, w: 520, h: 449, mask: heartBlackMask },
  ],
}
FRAMES['heart-navy'] = {
  name: '하트 네이비',
  src: heartNavy,
  w: 680,
  h: 619,
  holes: [
    { x: 80, y: 81, w: 520, h: 449, mask: heartNavyMask },
  ],
}
FRAMES['heart-lightpink'] = {
  name: '하트 연핑크',
  src: heartLightPink,
  w: 682,
  h: 620,
  holes: [
    { x: 81, y: 82, w: 520, h: 448, mask: heartLightPinkMask },
  ],
}
FRAMES['heart-lightyellow'] = {
  name: '하트 연노랑',
  src: heartLightYellow,
  w: 682,
  h: 619,
  holes: [
    { x: 81, y: 82, w: 520, h: 448, mask: heartLightYellowMask },
  ],
}
FRAMES['circle-sky'] = {
  name: '원형 연하늘',
  src: circleSky,
  w: 684,
  h: 686,
  holes: [
    { x: 77, y: 70, w: 530, h: 536, mask: circleSkyMask },
  ],
}
FRAMES['circle-white'] = {
  name: '원형 하양',
  src: circleWhite,
  w: 684,
  h: 686,
  holes: [
    { x: 78, y: 71, w: 528, h: 535, mask: circleWhiteMask },
  ],
}
FRAMES['circle-pink'] = {
  name: '원형 진분홍',
  src: circlePink,
  w: 686,
  h: 687,
  holes: [
    { x: 80, y: 72, w: 526, h: 534, mask: circlePinkMask },
  ],
}
FRAMES['circle-black'] = {
  name: '원형 검정',
  src: circleBlack,
  w: 684,
  h: 686,
  holes: [
    { x: 78, y: 71, w: 528, h: 535, mask: circleBlackMask },
  ],
}
FRAMES['circle-navy'] = {
  name: '원형 네이비',
  src: circleNavy,
  w: 684,
  h: 686,
  holes: [
    { x: 78, y: 71, w: 528, h: 535, mask: circleNavyMask },
  ],
}
FRAMES['circle-lightpink'] = {
  name: '원형 연핑크',
  src: circleLightPink,
  w: 684,
  h: 687,
  holes: [
    { x: 78, y: 72, w: 528, h: 535, mask: circleLightPinkMask },
  ],
}
FRAMES['circle-lightyellow'] = {
  name: '원형 연노랑',
  src: circleLightYellow,
  w: 684,
  h: 686,
  holes: [
    { x: 78, y: 71, w: 528, h: 535, mask: circleLightYellowMask },
  ],
}
FRAMES['square-sky'] = {
  name: '정사각 연하늘',
  src: squareSky,
  w: 685,
  h: 686,
  holes: [
    { x: 79, y: 79, w: 525, h: 527 },
  ],
}
FRAMES['square-white'] = {
  name: '정사각 하양',
  src: squareWhite,
  w: 685,
  h: 688,
  holes: [
    { x: 80, y: 81, w: 524, h: 526 },
  ],
}
FRAMES['square-pink'] = {
  name: '정사각 진분홍',
  src: squarePink,
  w: 688,
  h: 689,
  holes: [
    { x: 82, y: 82, w: 523, h: 525 },
  ],
}
FRAMES['square-black'] = {
  name: '정사각 검정',
  src: squareBlack,
  w: 685,
  h: 687,
  holes: [
    { x: 81, y: 81, w: 524, h: 526 },
  ],
}
FRAMES['square-navy'] = {
  name: '정사각 네이비',
  src: squareNavy,
  w: 685,
  h: 687,
  holes: [
    { x: 81, y: 81, w: 524, h: 526 },
  ],
}
FRAMES['square-lightpink'] = {
  name: '정사각 연핑크',
  src: squareLightPink,
  w: 685,
  h: 688,
  holes: [
    { x: 81, y: 81, w: 524, h: 526 },
  ],
}
FRAMES['square-lightyellow'] = {
  name: '정사각 연노랑',
  src: squareLightYellow,
  w: 686,
  h: 688,
  holes: [
    { x: 81, y: 81, w: 524, h: 526 },
  ],
}
FRAMES['portrait-sky'] = {
  name: '세로 3:4 연하늘',
  src: portraitSky,
  w: 685,
  h: 842,
  holes: [
    { x: 80, y: 80, w: 525, h: 682 },
  ],
}
FRAMES['portrait-white'] = {
  name: '세로 3:4 하양',
  src: portraitWhite,
  w: 685,
  h: 842,
  holes: [
    { x: 81, y: 80, w: 524, h: 682 },
  ],
}
FRAMES['portrait-lightyellow'] = {
  name: '세로 3:4 연노랑',
  src: portraitLightYellow,
  w: 685,
  h: 843,
  holes: [
    { x: 81, y: 81, w: 524, h: 681 },
  ],
}
FRAMES['portrait-lightpink'] = {
  name: '세로 3:4 연핑크',
  src: portraitLightPink,
  w: 685,
  h: 843,
  holes: [
    { x: 81, y: 81, w: 524, h: 681 },
  ],
}
FRAMES['portrait-pink'] = {
  name: '세로 3:4 진분홍',
  src: portraitPink,
  w: 687,
  h: 845,
  holes: [
    { x: 82, y: 83, w: 523, h: 680 },
  ],
}
FRAMES['portrait-black'] = {
  name: '세로 3:4 검정',
  src: portraitBlack,
  w: 685,
  h: 843,
  holes: [
    { x: 80, y: 81, w: 525, h: 681 },
  ],
}
FRAMES['portrait-navy'] = {
  name: '세로 3:4 네이비',
  src: portraitNavy,
  w: 685,
  h: 843,
  holes: [
    { x: 80, y: 81, w: 525, h: 681 },
  ],
}
FRAMES['landscape-sky'] = {
  name: '가로 4:3 연하늘',
  src: landscapeSky,
  w: 842,
  h: 685,
  holes: [
    { x: 80, y: 80, w: 682, h: 525 },
  ],
}
FRAMES['landscape-white'] = {
  name: '가로 4:3 하양',
  src: landscapeWhite,
  w: 842,
  h: 685,
  holes: [
    { x: 80, y: 80, w: 682, h: 524 },
  ],
}
FRAMES['landscape-lightyellow'] = {
  name: '가로 4:3 연노랑',
  src: landscapeLightYellow,
  w: 843,
  h: 685,
  holes: [
    { x: 81, y: 80, w: 681, h: 524 },
  ],
}
FRAMES['landscape-lightpink'] = {
  name: '가로 4:3 연핑크',
  src: landscapeLightPink,
  w: 843,
  h: 685,
  holes: [
    { x: 81, y: 80, w: 681, h: 524 },
  ],
}
FRAMES['landscape-pink'] = {
  name: '가로 4:3 진분홍',
  src: landscapePink,
  w: 845,
  h: 687,
  holes: [
    { x: 83, y: 82, w: 680, h: 523 },
  ],
}
FRAMES['landscape-black'] = {
  name: '가로 4:3 검정',
  src: landscapeBlack,
  w: 843,
  h: 685,
  holes: [
    { x: 81, y: 80, w: 681, h: 525 },
  ],
}
FRAMES['landscape-navy'] = {
  name: '가로 4:3 네이비',
  src: landscapeNavy,
  w: 843,
  h: 685,
  holes: [
    { x: 81, y: 80, w: 681, h: 525 },
  ],
}

FRAMES['star-sky-black'] = {
  name: '별 하늘 검정별',
  src: starSkyBlack,
  w: 1160,
  h: 1740,
  holes: [
    { x: 116, y: 168, w: 928, h: 1228 },
  ],
}
FRAMES['star-lemon-brown'] = {
  name: '별 레몬 갈색별',
  src: starLemonBrown,
  w: 1160,
  h: 1740,
  holes: [
    { x: 116, y: 168, w: 928, h: 1228 },
  ],
}
FRAMES['star-lightpink-brown'] = {
  name: '별 연핑크 갈색별',
  src: starLightPinkBrown,
  w: 1160,
  h: 1740,
  holes: [
    { x: 116, y: 168, w: 928, h: 1228 },
  ],
}
FRAMES['star-mint-brown'] = {
  name: '별 민트 갈색별',
  src: starMintBrown,
  w: 1160,
  h: 1740,
  holes: [
    { x: 116, y: 168, w: 928, h: 1228 },
  ],
}
FRAMES['star-lavender-navy'] = {
  name: '별 라벤더 네이비별',
  src: starLavenderNavy,
  w: 1160,
  h: 1740,
  holes: [
    { x: 116, y: 168, w: 928, h: 1228 },
  ],
}
FRAMES['star-cream-red'] = {
  name: '별 크림 빨강별',
  src: starCreamRed,
  w: 1160,
  h: 1740,
  holes: [
    { x: 116, y: 168, w: 928, h: 1228 },
  ],
}

export const FRAME_KEYS = Object.keys(FRAMES)
