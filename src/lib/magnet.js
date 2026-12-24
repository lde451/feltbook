// The editor's magnet: pulls a moved item to the middle of the page and a turned one to
// the nearest quarter turn.
const PULL = 7 // px from the middle line where it catches
const PULL_DEG = 4

// Position (in % of the page) after the pull, and which middle lines caught the item.
export function pullToMiddle({ x, y, w, h }, pageSize) {
  const near = (PULL / pageSize) * 100
  const onV = Math.abs(x + w / 2 - 50) < near
  const onH = Math.abs(y + h / 2 - 50) < near
  return { x: onV ? 50 - w / 2 : x, y: onH ? 50 - h / 2 : y, lines: { v: onV, h: onH } }
}

// deg is -180 to 180 and stays in that range.
export function pullToQuarter(deg) {
  const quarter = Math.round(deg / 90) * 90
  return Math.abs(deg - quarter) < PULL_DEG ? quarter : deg
}
