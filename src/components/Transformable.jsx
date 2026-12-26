import { useLayoutEffect, useRef, useState } from 'react'
import { pullToMiddle, pullToQuarter } from '../lib/magnet.js'

const MIN = 4
const STICK = 25 // px from the item's edge to the middle of the rotate handle
const SLOP = 6 // px the pointer may wander and still count as a tap
const ABOVE = 15 // px a handle may stick out above the page, where there is room for it

// Wraps a page item so it can be dragged, resized (keeping its ratio) and rotated.
// A tape also gets a handle at one end that changes only its length.
// Positions are stored as percentages of the page, so the page can be any size.
// part="body" draws the item inside the clipped page; part="overlay" draws only the
// outline (cut off at the page edge, like the item) and the handles. A handle that would
// fall off the page moves to another corner or side of the item, so it stays reachable.
// magnet: pull to the page's middle lines and to quarter turns; onLines tells which middle
// lines hold the item during a drag (null once it ends).
// onTap gets the element under a tap (not a drag) on the item.
export default function Transformable({ item, pageRef, pinchRef, tapSelect, editable, selected, magnet, onLines, onSelect, onTap, onChange, part = 'body', children }) {
  const drag = useRef(null)
  const downAt = useRef(null)
  const [dragging, setDragging] = useState(false)
  const spots = useRef(null) // where the handles sit, kept while one of them is dragged
  const [, setPlaced] = useState(false)

  // The page element is not there yet when an item is already picked as the page first
  // appears (the editor switches layout, e.g. a tablet is turned), so place the handles then.
  useLayoutEffect(() => {
    if (part === 'overlay' && !spots.current) setPlaced(true)
  }, [part])

  function begin(mode, tip = 1) {
    return (e) => {
      if (!editable) return
      downAt.current = { x: e.clientX, y: e.clientY }
      // The book itself moves under the finger (PanZoom), so an item is picked by a
      // tap (onClick) and can be dragged from then on.
      if (tapSelect && !selected) return
      e.stopPropagation()
      e.preventDefault()
      onSelect()
      // On touch screens a finger is imprecise, so the first tap only picks the
      // item; it moves only once it is the selected one.
      if (mode === 'move' && e.pointerType === 'touch' && !selected) return
      const rect = pageRef.current.getBoundingClientRect()
      const cx = rect.left + ((item.x + item.w / 2) / 100) * rect.width
      const cy = rect.top + ((item.y + item.h / 2) / 100) * rect.height
      drag.current = {
        mode,
        tip,
        rect,
        cx,
        cy,
        px: e.clientX,
        py: e.clientY,
        start: item,
        dist0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
        angle0: Math.atan2(e.clientY - cy, e.clientX - cx),
      }
      e.currentTarget.setPointerCapture(e.pointerId)
      setDragging(true)
    }
  }

  function move(e) {
    const d = drag.current
    if (!d) return
    // A two-finger pinch took over; this finger no longer drags.
    if (pinchRef?.current) {
      end()
      return
    }
    const { start, rect } = d
    if (d.mode === 'move') {
      const dx = ((e.clientX - d.px) / rect.width) * 100
      const dy = ((e.clientY - d.py) / rect.height) * 100
      const x = clamp(start.x + dx, -start.w / 2, 100 - start.w / 2)
      const y = clamp(start.y + dy, -start.h / 2, 100 - start.h / 2)
      if (magnet) {
        const { lines, ...pulled } = pullToMiddle({ x, y, w: start.w, h: start.h }, rect.width)
        onLines?.(lines)
        onChange(pulled)
      } else onChange({ x, y })
    } else if (d.mode === 'resize') {
      const k = Math.hypot(e.clientX - d.cx, e.clientY - d.cy) / d.dist0
      const scale = Math.max(k, MIN / Math.min(start.w, start.h))
      const w = Math.min(start.w * scale, 140)
      const h = start.h * (w / start.w)
      const centerX = start.x + start.w / 2
      const centerY = start.y + start.h / 2
      onChange({ w, h, x: centerX - w / 2, y: centerY - h / 2 })
    } else if (d.mode === 'stretch') {
      // Only the dragged end moves, along the tape; the page is square, so % work both ways.
      const a = ((start.rot || 0) * Math.PI) / 180
      const along = (((e.clientX - d.px) * Math.cos(a) + (e.clientY - d.py) * Math.sin(a)) / rect.width) * 100
      const w = clamp(start.w + d.tip * along, MIN, 140)
      const shift = (d.tip * (w - start.w)) / 2
      const centerX = start.x + start.w / 2 + shift * Math.cos(a)
      const centerY = start.y + start.h / 2 + shift * Math.sin(a)
      onChange({ w, x: centerX - w / 2, y: centerY - start.h / 2 })
    } else if (d.mode === 'rotate') {
      const turned = ((Math.atan2(e.clientY - d.cy, e.clientX - d.cx) - d.angle0) * 180) / Math.PI
      const deg = (((start.rot || 0) + turned + 900) % 360) - 180
      onChange({ rot: Math.round(magnet ? pullToQuarter(deg) : deg) })
    }
  }

  function end() {
    drag.current = null
    setDragging(false)
    onLines?.(null)
  }

  function click(e) {
    if (tapSelect) onSelect()
    const d = downAt.current
    if (!onTap || !d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > SLOP) return
    // The pointer was captured by the item, so the click does not say what was hit inside it.
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (el && e.currentTarget.contains(el)) onTap(el)
  }

  const handlers = (mode, tip) => ({
    onPointerDown: begin(mode, tip),
    onPointerMove: move,
    onPointerUp: end,
    onPointerCancel: end,
  })

  const style = {
    left: `${item.x}%`,
    top: `${item.y}%`,
    width: `${item.w}%`,
    height: `${item.h}%`,
    transform: `rotate(${item.rot || 0}deg)`,
  }

  if (part === 'overlay') {
    if (pageRef.current && (!drag.current || !spots.current)) spots.current = pickSpots(item, pageRef.current)
    const { corner, side, tip } = spots.current ?? { corner: CORNERS[0], side: SIDES[0], tip: TIPS[0] }
    return (
      <>
        <div className="page__clip">
          <div className="item" style={style}>
            <span className="item__outline" />
          </div>
        </div>
        <span
          className="item__handle item__handle--rotate"
          title="돌리기"
          style={{ ...handleStyle(item, side), transform: `rotate(${(item.rot || 0) + side.turn}deg)` }}
          {...handlers('rotate')}
        />
        <span className="item__handle item__handle--resize" title="크기" style={handleStyle(item, corner)} {...handlers('resize')} />
        {item.type === 'tape' && (
          <span
            className="item__handle item__handle--stretch"
            title="길이"
            style={{ ...handleStyle(item, tip), transform: `rotate(${item.rot || 0}deg)` }}
            {...handlers('stretch', tip.sx)}
          />
        )}
      </>
    )
  }

  return (
    <div
      className={`item${editable ? ' item--editable' : ''}${selected ? ' is-selected' : ''}${item.locked ? ' is-locked' : ''}${dragging ? ' is-dragging' : ''}`}
      style={style}
      {...handlers('move')}
      onClick={editable ? click : undefined}
    >
      {children}
    </div>
  )
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

// Handle spots around an item, the usual one first: sx/sy = which edge of the item,
// out = px further out, turn = direction it points.
const CORNERS = [
  { sx: 1, sy: 1, out: 0 },
  { sx: -1, sy: 1, out: 0 },
  { sx: 1, sy: -1, out: 0 },
  { sx: -1, sy: -1, out: 0 },
]
const SIDES = [
  { sx: 0, sy: -1, out: STICK, turn: 0 },
  { sx: 0, sy: 1, out: STICK, turn: 180 },
  { sx: 1, sy: 0, out: STICK, turn: 90 },
  { sx: -1, sy: 0, out: STICK, turn: -90 },
]

// The two ends of a tape, for its length handle; far enough out to stay clear of the
// size handle on the corner of a thin tape.
const TIPS = [
  { sx: 1, sy: 0, out: 24 },
  { sx: -1, sy: 0, out: 24 },
]

// Middle of a handle on the page: x/y in % of the page plus dx/dy in px.
function spotAt(item, { sx, sy, out }) {
  const a = ((item.rot || 0) * Math.PI) / 180
  const turn = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]
  const [x, y] = turn((sx * item.w) / 2, (sy * item.h) / 2)
  const [dx, dy] = turn(sx * out, sy * out)
  return { x: item.x + item.w / 2 + x, y: item.y + item.h / 2 + y, dx, dy }
}

function pickSpots(item, pageEl) {
  const size = pageEl.getBoundingClientRect().width
  const fits = (spot) => {
    const p = spotAt(item, spot)
    const x = (p.x / 100) * size + p.dx
    const y = (p.y / 100) * size + p.dy
    return x >= 0 && x <= size && y >= -ABOVE && y <= size
  }
  return { corner: CORNERS.find(fits) ?? CORNERS[0], side: SIDES.find(fits) ?? SIDES[0], tip: TIPS.find(fits) ?? TIPS[0] }
}

// The clamp only matters for an item so big that none of its spots is on the page.
function handleStyle(item, spot) {
  const p = spotAt(item, spot)
  return {
    left: `clamp(0px, ${p.x}% + ${p.dx}px, 100%)`,
    top: `clamp(${-ABOVE}px, ${p.y}% + ${p.dy}px, 100%)`,
  }
}
