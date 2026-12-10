// Colour themes for the pickers. The first one is the original felt set.
export const COLOR_THEMES = [
  {
    key: 'basic',
    name: '기본',
    colors: ['#c8403f', '#ef8a7a', '#f4b6c2', '#f9c9a4', '#f8e08e', '#e9b949', '#a8dcc5', '#2f6b4f', '#a9cfea', '#2c3e66', '#cdb8e8', '#8b5a3c', '#f7f0e1', '#fffdf8'],
  },
  {
    key: 'vintage',
    name: '빈티지 크리스마스',
    colors: ['#a8323a', '#6e2430', '#d98880', '#ecc0b6', '#d6a23f', '#f0d98c', '#a9bc9f', '#3d5a45', '#8fa8bd', '#6b4a3a', '#e6d6bc', '#f1e8d8'],
  },
  {
    key: 'nordic',
    name: '노르딕 겨울',
    colors: ['#b8383b', '#d77a72', '#ecc4c0', '#e6d6bc', '#c9a063', '#48685a', '#9fb3a5', '#c9d3dc', '#7d93ab', '#2b3a55', '#4a4a52', '#ffffff'],
  },
  {
    key: 'coquette',
    name: '코케트 리본',
    colors: ['#b8283c', '#7a1f33', '#e88fa3', '#f2b8c3', '#f7d6da', '#fbf3ea', '#fffaf5', '#ece4dc', '#d9b77a', '#dcc8e6', '#cfe0ef', '#5a3a3a'],
  },
  {
    key: 'milktea',
    name: '밀크티 베이지',
    colors: ['#fbf6ee', '#f3dfc1', '#efe3d0', '#e2cdb2', '#d8bfa5', '#c4a283', '#a47e5f', '#7a5a48', '#4f3a2e', '#e8c8b5', '#b7a99a', '#b5c0a8'],
  },
  {
    key: 'pastel',
    name: '파스텔 봄',
    colors: ['#f2a5a5', '#fde2e4', '#fad2c3', '#ffd6a5', '#fff1b8', '#e2f0cb', '#9cc5a1', '#bfe3d0', '#c6def1', '#d7c9ef', '#f6c6ea', '#fffdf8'],
  },
  {
    key: 'forest',
    name: '숲속 피크닉',
    colors: ['#a9553b', '#e08a6b', '#f2b99a', '#ead2a8', '#dfb04e', '#f2e08a', '#9db27a', '#556b3a', '#b7d3df', '#4f7b96', '#7b4f36', '#f6eedf'],
  },
  {
    key: 'sea',
    name: '바다 여름',
    colors: ['#1f4e79', '#2f7fb5', '#6cb4d9', '#b9e0f0', '#e8f6f8', '#3c8d7a', '#7fc8a9', '#f3e4c4', '#f7c873', '#f28c6b', '#f6b9b0', '#fffdf8'],
  },
]

// Kept for callers that want the original flat list.
export const FELT_COLORS = COLOR_THEMES[0].colors

export const PATTERNS = [
  { key: 'none', name: '민무늬' },
  { key: 'snow', name: '눈송이' },
  { key: 'dots', name: '물방울' },
  { key: 'gingham', name: '체크' },
  { key: 'stripe', name: '줄무늬' },
]

// Text colour that stays readable on a given felt colour.
export function inkOn(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const lum = 0.299 * r + 0.587 * g + 0.114 * b
  return lum < 150 ? '#fffdf8' : '#3b2f2a'
}
