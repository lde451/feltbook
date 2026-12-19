import { useRef } from 'react'

const MIN = 4

// Wraps a page item so it can be dragged, resized (keeping its ratio) and rotated.
// Positions are stored as percentages of the page, so the page can be any size.
// part="body" draws the item inside the clipped page; part="overlay" draws only the
// outline and handles above the page, so handles stay reachable near the edges.
export default function Transformable({ item, pageRef, pinchRef, editable, selected, onSelect, onChange, part = 'body', children }) {
  const drag = useRef(null)

  function begin(mode) {
    return (e) => {
      if (!editable) return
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
        rect,
        cx,
        cy,
        px: e.clientX,
        py: e.clientY,
        start: item,
        dist0: Math.hypot(e.clientX - cx, e.clientY - cy) || 1,
      }
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }

  function move(e) {
    const d = drag.current
    if (!d) return
    // A two-finger pinch took over; this finger no longer drags.
    if (pinchRef?.current) {
      drag.current = null
      return
    }
    const { start, rect } = d
    if (d.mode === 'move') {
      const dx = ((e.clientX - d.px) / rect.width) * 100
      const dy = ((e.clientY - d.py) / rect.height) * 100
      onChange({
        x: clamp(start.x + dx, -start.w / 2, 100 - start.w / 2),
        y: clamp(start.y + dy, -start.h / 2, 100 - start.h / 2),
      })
    } else if (d.mode === 'resize') {
      const k = Math.hypot(e.clientX - d.cx, e.clientY - d.cy) / d.dist0
      const scale = Math.max(k, MIN / Math.min(start.w, start.h))
      const w = Math.min(start.w * scale, 140)
      const h = start.h * (w / start.w)
      const centerX = start.x + start.w / 2
      const centerY = start.y + start.h / 2
      onChange({ w, h, x: centerX - w / 2, y: centerY - h / 2 })
    } else if (d.mode === 'rotate') {
      let deg = (Math.atan2(e.clientY - d.cy, e.clientX - d.cx) * 180) / Math.PI + 90
      deg = ((deg + 540) % 360) - 180
      if (Math.abs(deg) < 4) deg = 0
      onChange({ rot: Math.round(deg) })
    }
  }

  function end() {
    drag.current = null
  }

  const handlers = (mode) => ({
    onPointerDown: begin(mode),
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
    return (
      <div className="item item--overlay" style={style}>
        <span className="item__outline" />
        <span className="item__handle item__handle--rotate" title="돌리기" {...handlers('rotate')} />
        <span className="item__handle item__handle--resize" title="크기" {...handlers('resize')} />
      </div>
    )
  }

  return (
    <div
      className={`item${editable ? ' item--editable' : ''}${selected ? ' is-selected' : ''}${item.locked ? ' is-locked' : ''}`}
      style={style}
      {...handlers('move')}
    >
      {children}
    </div>
  )
}

function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}
