// Ready-made pages: every frame layout, already decorated in every colour theme.
// People who don't want to decorate pick one and only add photos.
//
// A template is built from two parts:
// - SPOTS: per layout, where stickers and the caption go so they sit in the
//   free felt around the frames (or just over a frame corner, like a real
//   sticker), never over the middle of a photo.
// - KITS: per colour theme, the background colours and patterns, the
//   stickers (big "hero" ones and small accents), the label colour and captions.
import { LAYOUT_KEYS } from './layouts.js'
import { labelWidth, newId } from './book.js'

// Sticker spots are [x, y, size, rotation] (top-left corner, % of page).
// Spots of size >= 16 get a hero sticker, smaller ones an accent.
// The label spot is the centre of the caption tag and its height.
const SPOTS = {
  cover: {
    label: { cx: 50, cy: 41, h: 15, rot: -2 },
    sub: { cx: 50, cy: 57, h: 8.5, rot: 1 },
    stickers: [
      [7, 64, 27, -6],
      [66, 66, 26, 8],
      [70, 8, 17, 12],
      [9, 10, 14, -12],
      [42, 74, 15, 4],
    ],
  },
  single: {
    label: { cx: 50, cy: 85, h: 10, rot: -2 },
    stickers: [
      [3, 3, 18, -12],
      [79, 75, 19, 8],
      [82, 2, 12, 14],
      [6, 80, 12, -8],
    ],
  },
  big: {
    label: { cx: 24, cy: 66, h: 9, rot: -3 },
    stickers: [
      [80, 10, 17, 10],
      [81, 34, 13, -10],
      [5, 76, 19, -8],
      [28, 82, 13, 10],
    ],
  },
  trio: {
    label: { cx: 50, cy: 3.5, h: 7, rot: -1 },
    stickers: [
      [0, 60, 17, -10],
      [78, 62, 18, 10],
      [3, 83, 12, 8],
      [82, 84, 12, -8],
    ],
  },
  grid4: {
    label: { cx: 50, cy: 95, h: 8, rot: 1 },
    stickers: [
      [41, 39, 18, 0],
      [0, 0, 13, -12],
      [87, 0, 13, 12],
    ],
  },
  fourcut: {
    label: { cx: 69, cy: 50, h: 7, rot: -3 },
    stickers: [
      [85, 1, 14, 12],
      [37, 39, 11, -8],
      [84, 84, 16, 10],
      [38, 87, 11, 0],
    ],
  },
  circles: {
    label: { cx: 22, cy: 65, h: 9, rot: -3 },
    stickers: [
      [3, 75, 19, -8],
      [24, 81, 15, 10],
      [85, 40, 13, 12],
      [62, 42, 11, -6],
    ],
  },
  arch: {
    label: { cx: 76, cy: 30, h: 9, rot: 3 },
    stickers: [
      [62, 4, 19, 8],
      [86, 14, 12, -10],
      [5, 80, 17, -8],
      [86, 84, 13, 10],
      [36, 84, 11, 6],
    ],
  },
  heart: {
    label: { cx: 79, cy: 30, h: 9, rot: 4 },
    stickers: [
      [68, 4, 18, 10],
      [86, 42, 12, -8],
      [4, 62, 19, -10],
      [18, 82, 14, 8],
    ],
  },
}

const s = (kind, color) => ({ kind, color })

// Decoration kit per theme.
// bgs: [colour, pattern, label colour] per page, cycled. The cover uses `cover`
// with `coverLabel`.
const KITS = {
  basic: {
    name: '기본 크리스마스',
    cover: ['#c8403f', 'snow'],
    bgs: [['#a8dcc5', 'none', '#fffdf8'], ['#f7f0e1', 'dots', '#c8403f'], ['#f4b6c2', 'gingham', '#fffdf8'], ['#a9cfea', 'snow', '#2c3e66']],
    coverLabel: '#fffdf8',
    heroes: [s('tree', '#2f6b4f'), s('gift', '#c8403f'), s('stocking', '#c8403f'), s('snowman', '#c8403f'), s('wreath', '#2f6b4f'), s('mitten', '#2f6b4f')],
    accents: [s('star', '#e9b949'), s('candy', '#c8403f'), s('snowflake', '#fffdf8'), s('bell', '#e9b949'), s('holly', '#2f6b4f')],
    title: '우리의 크리스마스',
    sub: '2026 겨울',
    captions: ['메리 크리스마스!', '함께라서 따뜻해', '12월 25일', '우리 둘이', '눈 오는 날', '최고의 하루', '또 가자!', '사랑해'],
  },
  vintage: {
    name: '빈티지 크리스마스',
    cover: ['#a8323a', 'snow'],
    bgs: [['#f7f0e1', 'stripe', '#a8323a'], ['#a9bc9f', 'none', '#f7f0e1'], ['#ecc0b6', 'gingham', '#6e2430'], ['#e6d6bc', 'dots', '#3d5a45']],
    coverLabel: '#f7f0e1',
    heroes: [s('wreath', '#3d5a45'), s('gingerbread', '#c4824a'), s('rudolph', '#a47e5f'), s('stocking', '#a8323a'), s('santa', '#a8323a'), s('mug', '#a8323a')],
    accents: [s('star', '#d6a23f'), s('holly', '#3d5a45'), s('candy', '#a8323a'), s('bell', '#d6a23f'), s('bow', '#a8323a')],
    title: 'Merry Christmas',
    sub: '우리의 겨울 이야기',
    captions: ['따뜻한 겨울', '12월 24일', '우리의 추억', '함께한 날들', '포근한 하루', '메리 크리스마스', '선물 같은 너', '오늘도 행복'],
  },
  nordic: {
    name: '노르딕 겨울',
    cover: ['#2b3a55', 'snow'],
    bgs: [['#c9d3dc', 'snow', '#2b3a55'], ['#e6d6bc', 'none', '#c8403f'], ['#9fb3a5', 'snow', '#fffdf8'], ['#ecc0b6', 'dots', '#2b3a55']],
    coverLabel: '#fffdf8',
    heroes: [s('tree', '#48685a'), s('snowman', '#c8403f'), s('mitten', '#c8403f'), s('sleigh', '#c8403f'), s('rudolph', '#a47e5f'), s('santaHat', '#c8403f')],
    accents: [s('snowflake', '#fffdf8'), s('star', '#c9a063'), s('moon', '#e6d6bc'), s('bell', '#c9a063'), s('sparkle', '#fffdf8')],
    title: '겨울 이야기',
    sub: 'Winter 2026',
    captions: ['첫눈 오는 날', '포근한 겨울', '함께 걷던 길', '눈사람 만들기', '하얀 크리스마스', '따뜻한 코코아', '겨울 여행', '우리 둘'],
  },
  coquette: {
    name: '코케트 리본',
    cover: ['#f7d6da', 'dots'],
    bgs: [['#f7f0e1', 'gingham', '#b8283c'], ['#f4b6c2', 'dots', '#fffdf8'], ['#fffdf8', 'stripe', '#e88fa3'], ['#dcc8e6', 'none', '#b8283c']],
    coverLabel: '#b8283c',
    heroes: [s('bow', '#b8283c'), s('cake', '#f4b6c2'), s('letter', '#f7f0e1'), s('strawberry', '#b8283c'), s('btnHeart', '#e88fa3'), s('flower', '#f4b6c2')],
    accents: [s('heart', '#e88fa3'), s('sparkle', '#d9b77a'), s('cherry', '#b8283c'), s('bow', '#e88fa3'), s('heart', '#b8283c')],
    title: 'my love',
    sub: '너와 나의 기록',
    captions: ['사랑해', '너랑 나랑', '첫 데이트', '우리의 날', '오늘도 예뻐', 'love you', '함께라서 좋아', '고마워'],
  },
  milktea: {
    name: '밀크티 베이지',
    cover: ['#c4a283', 'none'],
    bgs: [['#e6d6bc', 'gingham', '#6b4a3a'], ['#fffdf8', 'dots', '#c4a283'], ['#e6d6bc', 'none', '#fffdf8'], ['#f7f0e1', 'stripe', '#4f3a2e']],
    coverLabel: '#fffdf8',
    heroes: [s('bear', '#c4a283'), s('mug', '#a47e5f'), s('letter', '#fffdf8'), s('btnBear', '#a47e5f'), s('cupcake', '#d8bfa5'), s('bunny', '#fffdf8')],
    accents: [s('heart', '#d8bfa5'), s('star', '#d8bfa5'), s('cloud', '#fffdf8'), s('bow', '#6b4a3a'), s('sparkle', '#e6d6bc')],
    title: '우리의 하루',
    sub: 'our little days',
    captions: ['포근한 오후', '카페 데이트', '오늘의 우리', '느긋한 하루', '좋아하는 순간', '고마운 날', '함께 마신 커피', '또 보자'],
  },
  pastel: {
    name: '파스텔 봄',
    cover: ['#c6def1', 'dots'],
    bgs: [['#f7d6da', 'none', '#f2a5a5'], ['#e2f0cb', 'dots', '#9cc5a1'], ['#fff1b8', 'gingham', '#ffd6a5'], ['#dcc8e6', 'none', '#fffdf8']],
    coverLabel: '#fffdf8',
    heroes: [s('rainbow', '#f7d6da'), s('bunny', '#fffdf8'), s('flower', '#f6c6ea'), s('strawberry', '#f2a5a5'), s('cupcake', '#c6def1'), s('btnFlower', '#fff1b8')],
    accents: [s('cloud', '#fffdf8'), s('sparkle', '#fff1b8'), s('heart', '#f2a5a5'), s('clover', '#9cc5a1'), s('star', '#ffd6a5')],
    title: '우리의 봄날',
    sub: '말랑한 추억',
    captions: ['꽃구경', '봄 소풍', '햇살 좋은 날', '우리 같이', '설레는 하루', '행복해', '오늘의 기억', '반짝반짝'],
  },
  forest: {
    name: '숲속 피크닉',
    cover: ['#556b3a', 'none'],
    bgs: [['#f7f0e1', 'gingham', '#556b3a'], ['#9db27a', 'dots', '#f7f0e1'], ['#ead2a8', 'none', '#a9553b'], ['#c6def1', 'none', '#4f7b96']],
    coverLabel: '#f7f0e1',
    heroes: [s('mushroom', '#a9553b'), s('bear', '#8b5a3c'), s('apple', '#a9553b'), s('bunny', '#f7f0e1'), s('bunting', '#e08a6b'), s('flower', '#f9c9a4')],
    accents: [s('clover', '#9db27a'), s('sparkle', '#f8e08e'), s('cherry', '#a9553b'), s('notes', '#4f7b96'), s('star', '#d6a23f')],
    title: '숲속 피크닉',
    sub: '함께 걷는 길',
    captions: ['소풍 가는 날', '도시락 냠냠', '나무 그늘 아래', '산책', '바람 좋은 날', '우리 둘이', '초록초록', '또 오자'],
  },
  sea: {
    name: '바다 여름',
    cover: ['#1f4e79', 'dots'],
    bgs: [['#c6def1', 'stripe', '#1f4e79'], ['#e6d6bc', 'dots', '#f28c6b'], ['#fffdf8', 'none', '#2f7fb5'], ['#7fc8a9', 'none', '#fffdf8']],
    coverLabel: '#fffdf8',
    heroes: [s('btnStar', '#f7c873'), s('cloud', '#fffdf8'), s('letter', '#e6d6bc'), s('bunting', '#6cb4d9'), s('moon', '#f7c873'), s('flower', '#f28c6b')],
    accents: [s('star', '#f7c873'), s('sparkle', '#fffdf8'), s('heart', '#f28c6b'), s('notes', '#1f4e79'), s('btnStar', '#6cb4d9')],
    title: '우리의 여름',
    sub: '파도 소리와 함께',
    captions: ['바다 보러 가자', '여름 여행', '파란 하늘', '모래사장', '시원한 하루', '노을 지는 바다', '우리 둘이', '또 오자!'],
  },
}

// Theme list for the pickers, with a few colours to show on the chip.
export const TEMPLATE_THEMES = Object.entries(KITS).map(([key, kit]) => ({
  key,
  name: kit.name,
  colors: [kit.cover[0], ...kit.bgs.map((b) => b[0])],
}))

function label(text, color, { cx, cy, h, rot }) {
  const w = labelWidth(text, h)
  return { id: newId(), type: 'label', text, color, h, w, x: cx - w / 2, y: cy - h / 2, rot }
}

function sticker({ kind, color }, [x, y, size, rot]) {
  return { id: newId(), type: 'sticker', kind, color, x, y, w: size, h: size, rot }
}

// Index of a layout among the photo layouts (cover excluded), used to vary picks.
const PHOTO_LAYOUTS = LAYOUT_KEYS.filter((k) => k !== 'cover')

// A finished page for one theme and layout. Photos are left empty.
export function templatePage(themeKey, layout) {
  const kit = KITS[themeKey] ?? KITS.basic
  const spots = SPOTS[layout] ?? SPOTS.single
  const n = Math.max(0, PHOTO_LAYOUTS.indexOf(layout))
  const [color, pattern, ink] = layout === 'cover' ? [...kit.cover, kit.coverLabel] : kit.bgs[n % kit.bgs.length]
  let hero = n
  let accent = n * 2
  const items = spots.stickers.map((spot) =>
    sticker(spot[2] >= 16 ? kit.heroes[hero++ % kit.heroes.length] : kit.accents[accent++ % kit.accents.length], spot),
  )
  if (layout === 'cover') {
    items.push(label(kit.title, ink, spots.label))
    items.push(label(kit.sub, ink, spots.sub))
  } else {
    items.push(label(kit.captions[n % kit.captions.length], ink, spots.label))
  }
  return { id: newId(), layout, bg: { color, pattern }, photos: [], items, template: themeKey }
}

// A whole book in one theme: the cover, then one page per frame layout.
export function templateBook(themeKey) {
  return LAYOUT_KEYS.map((layout) => templatePage(themeKey, layout))
}

export function templateTitle(themeKey) {
  return (KITS[themeKey] ?? KITS.basic).title
}
