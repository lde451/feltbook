// Places embroidery stitches along an SVG path outline, so every stitch has
// the same length and the same spacing, like hand sewing (see Edge in
// feltStickers.jsx). Supports the path commands the stickers use:
// M L H V C Q A Z, absolute and relative.

const STEP = 0.4 // flattening step, in sticker units

function tokens(d) {
  return d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g) ?? []
}

// Point on an SVG elliptical arc, by endpoint parameters (SVG spec F.6.5).
function arcPoints(x1, y1, rx, ry, phi, large, sweep, x2, y2) {
  const rad = (phi * Math.PI) / 180
  const cos = Math.cos(rad)
  const sin = Math.sin(rad)
  const dx = (x1 - x2) / 2
  const dy = (y1 - y2) / 2
  const xp = cos * dx + sin * dy
  const yp = -sin * dx + cos * dy
  rx = Math.abs(rx)
  ry = Math.abs(ry)
  const lam = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry)
  if (lam > 1) {
    rx *= Math.sqrt(lam)
    ry *= Math.sqrt(lam)
  }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp
  const den = rx * rx * yp * yp + ry * ry * xp * xp
  let k = Math.sqrt(Math.max(0, num / den))
  if (large === sweep) k = -k
  const cxp = (k * rx * yp) / ry
  const cyp = (-k * ry * xp) / rx
  const cx = cos * cxp - sin * cyp + (x1 + x2) / 2
  const cy = sin * cxp + cos * cyp + (y1 + y2) / 2
  const ang = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
    return a
  }
  const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry)
  let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry)
  if (!sweep && dt > 0) dt -= 2 * Math.PI
  if (sweep && dt < 0) dt += 2 * Math.PI
  const n = Math.max(2, Math.ceil((Math.abs(dt) * Math.max(rx, ry)) / STEP))
  const pts = []
  for (let i = 1; i <= n; i++) {
    const t = t1 + (dt * i) / n
    const ex = rx * Math.cos(t)
    const ey = ry * Math.sin(t)
    pts.push([cos * ex - sin * ey + cx, sin * ex + cos * ey + cy])
  }
  return pts
}

function bezier(p0, p1, p2, p3) {
  const est = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) + Math.hypot(p3[0] - p2[0], p3[1] - p2[1])
  const n = Math.max(2, Math.ceil(est / STEP))
  const pts = []
  for (let i = 1; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    pts.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ])
  }
  return pts
}

function line(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP))
  const pts = []
  for (let i = 1; i <= n; i++) pts.push([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n])
  return pts
}

// Path → list of closed outlines, each a dense list of points.
export function flatten(d) {
  const t = tokens(d)
  const out = []
  let cur = null
  let x = 0
  let y = 0
  let sx = 0
  let sy = 0
  let cmd = ''
  let i = 0
  const num = () => parseFloat(t[i++])
  const push = (pts) => {
    cur.push(...pts)
    ;[x, y] = pts[pts.length - 1]
  }
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) cmd = t[i++]
    const rel = cmd === cmd.toLowerCase()
    const ox = rel ? x : 0
    const oy = rel ? y : 0
    switch (cmd.toUpperCase()) {
      case 'M': {
        x = num() + ox
        y = num() + oy
        sx = x
        sy = y
        cur = [[x, y]]
        out.push(cur)
        cmd = rel ? 'l' : 'L'
        break
      }
      case 'L': {
        const nx = num() + ox
        push(line([x, y], [nx, num() + oy]))
        break
      }
      case 'H':
        push(line([x, y], [num() + ox, y]))
        break
      case 'V':
        push(line([x, y], [x, num() + oy]))
        break
      case 'C': {
        const p1 = [num() + ox, num() + oy]
        const p2 = [num() + ox, num() + oy]
        const p3 = [num() + ox, num() + oy]
        push(bezier([x, y], p1, p2, p3))
        break
      }
      case 'Q': {
        const q = [num() + ox, num() + oy]
        const p3 = [num() + ox, num() + oy]
        const p1 = [x + ((q[0] - x) * 2) / 3, y + ((q[1] - y) * 2) / 3]
        const p2 = [p3[0] + ((q[0] - p3[0]) * 2) / 3, p3[1] + ((q[1] - p3[1]) * 2) / 3]
        push(bezier([x, y], p1, p2, p3))
        break
      }
      case 'A': {
        const rx = num()
        const ry = num()
        const phi = num()
        const large = num() !== 0
        const sweep = num() !== 0
        const nx = num() + ox
        const ny = num() + oy
        push(arcPoints(x, y, rx, ry, phi, large, sweep, nx, ny))
        break
      }
      case 'Z': {
        if (Math.hypot(x - sx, y - sy) > 0.01) push(line([x, y], [sx, sy]))
        x = sx
        y = sy
        break
      }
      default:
        i++
    }
  }
  return out.filter((p) => p.length > 2)
}

// Even samples along a closed outline: point, inward normal, and the
// arc-length position. `smooth` averages the direction over that length,
// so stitches turn gently round sharp corners.
function sampler(pts, smooth, hole) {
  const n = pts.length
  const cum = [0]
  for (let i = 1; i <= n; i++) {
    const a = pts[i - 1]
    const b = pts[i % n]
    cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  const L = cum[n]
  let area = 0
  for (let i = 0; i < n; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]
    area += a[0] * b[1] - b[0] * a[1]
  }
  // SVG y points down: area > 0 is clockwise. A hole's felt lies outside it.
  const sign = (area > 0 ? 1 : -1) * (hole ? -1 : 1)
  let j = 0
  const at = (s) => {
    s = ((s % L) + L) % L
    if (s < cum[j]) j = 0
    while (cum[j + 1] < s) j++
    const a = pts[j]
    const b = pts[(j + 1) % n]
    const seg = cum[j + 1] - cum[j] || 1
    const t = (s - cum[j]) / seg
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  const normal = (s) => {
    const a = at(s - smooth)
    const b = at(s + smooth)
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    return [(-dy / len) * sign, (dx / len) * sign]
  }
  return { L, at, normal }
}

const f = (v) => v.toFixed(2)

// Path data for stitches round every outline of `d`.
// across: short stitches across the edge, from `inset` to `inset + len` in
// from the outline. Otherwise a running stitch: dashes `len` long along the
// outline, `inset` in from it. `pitch` is the distance from one stitch to
// the next; it is adjusted so the stitches meet evenly all the way round.
function inside([x, y], poly) {
  let c = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]
    const [xj, yj] = poly[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

export function stitchPath(d, { inset, len, pitch, across, smooth = 1.2 }) {
  let out = ''
  const rings = flatten(d)
  for (const pts of rings) {
    const hole = rings.some((other) => other !== pts && inside(pts[0], other))
    const { L, at, normal } = sampler(pts, smooth, hole)
    const n = Math.max(3, Math.round(L / pitch))
    const step = L / n
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * step
      if (across) {
        const p = at(s)
        const q = normal(s)
        out += `M${f(p[0] + q[0] * inset)} ${f(p[1] + q[1] * inset)} L${f(p[0] + q[0] * (inset + len))} ${f(p[1] + q[1] * (inset + len))}`
      } else {
        const pt = (u) => {
          const p = at(u)
          const q = normal(u)
          return `${f(p[0] + q[0] * inset)} ${f(p[1] + q[1] * inset)}`
        }
        out += `M${pt(s - len / 2)} Q${pt(s)} ${pt(s + len / 2)}`
      }
    }
  }
  return out
}
