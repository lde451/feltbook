// Page frame layouts, modelled on the design sheet.
// Coordinates are percentages of a square page. Circle slots must be square.
export const FRAME = {
  pink: '#f2a7b8',
  rose: '#e07a8c',
  mint: '#8fd1b5',
  yellow: '#f6d76b',
  sky: '#8ec3ea',
  lavender: '#c3a8e6',
  peach: '#f7b98b',
  green: '#9ccf8a',
}

export const LAYOUTS = {
  cover: { name: '표지', slots: [] },
  single: {
    name: '큰 사진 1장',
    slots: [{ x: 10, y: 12, w: 80, h: 62, shape: 'rect', frame: FRAME.pink }],
  },
  big: {
    name: '큰 사진 + 작은 사진',
    slots: [
      { x: 8, y: 6, w: 70, h: 52, shape: 'rect', frame: FRAME.peach },
      { x: 46, y: 60, w: 46, h: 34, shape: 'rect', frame: FRAME.pink },
    ],
  },
  trio: {
    name: '세로 2장 + 가로 1장',
    slots: [
      { x: 6, y: 8, w: 42, h: 46, shape: 'rect', frame: FRAME.rose },
      { x: 52, y: 8, w: 42, h: 46, shape: 'rect', frame: FRAME.mint },
      { x: 18, y: 58, w: 58, h: 36, shape: 'rect', frame: FRAME.yellow },
    ],
  },
  grid4: {
    name: '2×2 격자',
    slots: [
      { x: 5, y: 7, w: 44, h: 40, shape: 'rect', frame: FRAME.rose },
      { x: 51, y: 7, w: 44, h: 40, shape: 'rect', frame: FRAME.yellow },
      { x: 5, y: 51, w: 44, h: 40, shape: 'rect', frame: FRAME.green },
      { x: 51, y: 51, w: 44, h: 40, shape: 'rect', frame: FRAME.sky },
    ],
  },
  fourcut: {
    name: '세로 네컷 + 원형',
    slots: [
      { x: 8, y: 5, w: 30, h: 22, shape: 'rect', frame: FRAME.pink },
      { x: 8, y: 28, w: 30, h: 22, shape: 'rect', frame: FRAME.pink },
      { x: 8, y: 51, w: 30, h: 22, shape: 'rect', frame: FRAME.pink },
      { x: 8, y: 74, w: 30, h: 22, shape: 'rect', frame: FRAME.pink },
      { x: 50, y: 8, w: 40, h: 40, shape: 'circle', frame: FRAME.peach },
      { x: 46, y: 52, w: 44, h: 44, shape: 'circle', frame: FRAME.peach },
    ],
  },
  circles: {
    name: '원형 2개 + 사진',
    slots: [
      { x: 4, y: 6, w: 52, h: 52, shape: 'circle', frame: FRAME.sky },
      { x: 60, y: 6, w: 34, h: 34, shape: 'circle', frame: FRAME.yellow },
      { x: 44, y: 58, w: 50, h: 36, shape: 'rect', frame: FRAME.pink },
    ],
  },
  arch: {
    name: '아치형 + 사진',
    slots: [
      { x: 7, y: 8, w: 48, h: 66, shape: 'arch', frame: FRAME.lavender },
      { x: 59, y: 38, w: 35, h: 46, shape: 'rect', frame: FRAME.pink },
    ],
  },
  heart: {
    name: '하트 + 타원',
    slots: [
      { x: 6, y: 5, w: 54, h: 52, shape: 'heart', frame: FRAME.rose },
      { x: 38, y: 58, w: 56, h: 38, shape: 'circle', frame: FRAME.pink },
    ],
  },
}

export const LAYOUT_KEYS = Object.keys(LAYOUTS)

// SVG path for a shape filling a W×H box at (ox, oy).
export function shapePath(shape, W, H, ox = 0, oy = 0) {
  const X = (v) => (ox + v).toFixed(1)
  const Y = (v) => (oy + v).toFixed(1)
  if (shape === 'circle') {
    const rx = W / 2
    const ry = H / 2
    return `M${X(0)},${Y(ry)} A${rx},${ry} 0 1 0 ${X(W)},${Y(ry)} A${rx},${ry} 0 1 0 ${X(0)},${Y(ry)} Z`
  }
  if (shape === 'arch') {
    const r = W / 2
    const b = Math.min(W, H) * 0.08
    return `M${X(0)},${Y(H - b)} L${X(0)},${Y(r)} A${r},${r} 0 0 1 ${X(W)},${Y(r)} L${X(W)},${Y(H - b)} Q${X(W)},${Y(H)} ${X(W - b)},${Y(H)} L${X(b)},${Y(H)} Q${X(0)},${Y(H)} ${X(0)},${Y(H - b)} Z`
  }
  if (shape === 'heart') {
    const p = (fx, fy) => `${X(W * fx)},${Y(H * fy)}`
    return `M${p(0.5, 0.96)} C${p(0.12, 0.68)} ${p(0, 0.42)} ${p(0, 0.27)} C${p(0, 0.08)} ${p(0.15, 0)} ${p(0.28, 0)} C${p(0.4, 0)} ${p(0.47, 0.07)} ${p(0.5, 0.17)} C${p(0.53, 0.07)} ${p(0.6, 0)} ${p(0.72, 0)} C${p(0.85, 0)} ${p(1, 0.08)} ${p(1, 0.27)} C${p(1, 0.42)} ${p(0.88, 0.68)} ${p(0.5, 0.96)} Z`
  }
  const r = Math.min(W, H) * 0.09
  return `M${X(r)},${Y(0)} H${X(W - r)} Q${X(W)},${Y(0)} ${X(W)},${Y(r)} V${Y(H - r)} Q${X(W)},${Y(H)} ${X(W - r)},${Y(H)} H${X(r)} Q${X(0)},${Y(H)} ${X(0)},${Y(H - r)} V${Y(r)} Q${X(0)},${Y(0)} ${X(r)},${Y(0)} Z`
}

// Same shape shrunk by `inset` on every side.
export function insetPath(shape, W, H, inset) {
  return shapePath(shape, W - inset * 2, H - inset * 2, inset, inset)
}
