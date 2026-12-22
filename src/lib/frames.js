import polaroid from '../assets/frames/polaroid.webp'

// Photo frames the user places on a page like a sticker, with a photo inside.
// Each frame is a picture with a see-through window; w/h are the picture's
// pixel size and `hole` is the window in those pixels. The photo is drawn
// under the picture, filling the window.
// polaroid.webp: the user's Gemini image (project files frames/), green screen removed.
export const FRAMES = {
  polaroid: { name: '폴라로이드', src: polaroid, w: 632, h: 769, hole: { x: 42, y: 46, w: 547, h: 560 } },
}

export const FRAME_KEYS = Object.keys(FRAMES)
