import { useEffect, useRef, useState } from 'react'

const MIN_ZOOM = 0.5
const MAX_ZOOM = 5
const SLOP = 6 // px a finger may wander and still count as a tap
const FIT = { x: 0, y: 0, z: 1 }

// True when a touch starts on the picked item (or its handles): that touch works
// on the item, everything else works on the book.
export const onPicked = (target) => Boolean(target.closest('.is-selected, .item__handle'))

// Lets the book be moved with one finger and zoomed with two, also past the edges
// of the screen. A quick double tap beside the picked item puts it back in place.
// `resetKey`: the view goes back to normal when this changes (another page).
export default function PanZoom({ resetKey, children }) {
  const boxRef = useRef(null)
  const layerRef = useRef(null)
  const [view, setView] = useState(FIT)
  const [moving, setMoving] = useState(null) // 'move' | 'zoom' while fingers move the book
  const latest = useRef(view)
  latest.current = view
  const touches = useRef(new Map())
  const gesture = useRef(null)
  const moved = useRef(false)
  const lastTap = useRef(null)
  const zoomVar = useRef(1)

  useEffect(() => setView(FIT), [resetKey])

  // The drawer changes the room for the book; keep the book in sight.
  useEffect(() => {
    const ro = new ResizeObserver(() => setView((v) => keepInSight(v)))
    ro.observe(boxRef.current)
    return () => ro.disconnect()
  }, [])

  // At least a quarter of the box stays covered by the book, so it cannot get lost.
  function keepInSight({ x, y, z }) {
    const box = boxRef.current
    const layer = layerRef.current
    const limX = Math.max(0, (box.clientWidth / 2 + layer.offsetWidth * z) / 2)
    const limY = Math.max(0, (box.clientHeight / 2 + layer.offsetHeight * z) / 2)
    return { x: clamp(x, -limX, limX), y: clamp(y, -limY, limY), z }
  }

  // Starts (or restarts, when a finger is added or lifted) from where the fingers are now.
  function start() {
    const r = layerRef.current.getBoundingClientRect()
    const v = latest.current
    gesture.current = {
      view: v,
      // Middle of the book before it was moved.
      cx: r.left + r.width / 2 - v.x,
      cy: r.top + r.height / 2 - v.y,
      ...fingers(touches.current),
    }
  }

  function down(e) {
    if (e.isPrimary) {
      touches.current.clear()
      moved.current = false
    }
    if (e.button !== 0) return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY, picked: onPicked(e.target) })
    if ([...touches.current.values()].some((t) => t.picked)) {
      gesture.current = null
      setMoving(null)
    } else start()
  }

  function move(e) {
    const t = touches.current.get(e.pointerId)
    if (!t) return
    t.x = e.clientX
    t.y = e.clientY
    const g = gesture.current
    if (!g) return
    const f = fingers(touches.current)
    if (!moved.current) {
      if (f.dist === 0 && Math.hypot(f.x - g.x, f.y - g.y) < SLOP) return
      moved.current = true
      if (e.pointerType === 'mouse') boxRef.current.setPointerCapture(e.pointerId)
    }
    setMoving(g.dist ? 'zoom' : 'move')
    const z = g.dist ? clamp(g.view.z * (f.dist / g.dist), MIN_ZOOM, MAX_ZOOM) : g.view.z
    const k = z / g.view.z
    // The spot between the fingers stays between the fingers.
    const next = keepInSight({
      x: f.x - g.cx - (g.x - g.cx - g.view.x) * k,
      y: f.y - g.cy - (g.y - g.cy - g.view.y) * k,
      z,
    })
    latest.current = next
    setView(next)
  }

  function up(e) {
    if (!touches.current.delete(e.pointerId)) return
    if (touches.current.size && gesture.current) start()
    else {
      gesture.current = null
      setMoving(null)
    }
  }

  function click(e) {
    // The end of a move is not a tap.
    if (moved.current) {
      e.stopPropagation()
      lastTap.current = null
      return
    }
    const prev = lastTap.current
    lastTap.current = onPicked(e.target) ? null : { t: e.timeStamp, x: e.clientX, y: e.clientY }
    if (prev && lastTap.current && e.timeStamp - prev.t < 350 && Math.hypot(e.clientX - prev.x, e.clientY - prev.y) < 30) {
      lastTap.current = null
      setView(FIT)
    }
  }

  // Changing --zoom redraws the page, so it waits until the fingers are done
  // (the outline and handles that use it are hidden meanwhile).
  if (moving !== 'zoom') zoomVar.current = view.z

  return (
    <div
      ref={boxRef}
      className="panzoom"
      onPointerDownCapture={down}
      onPointerMoveCapture={move}
      onPointerUpCapture={up}
      onPointerCancelCapture={up}
      onClickCapture={click}
    >
      <div
        ref={layerRef}
        className={`panzoom__layer${moving ? ' is-moving' : ''}${moving === 'zoom' ? ' is-zooming' : ''}${view.z <= 1 ? ' is-flat' : ''}`}
        style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`, '--zoom': zoomVar.current }}
      >
        {children}
      </div>
    </div>
  )
}

// Middle of the (first two) fingers and how far apart they are (0 for one finger).
function fingers(map) {
  const [a, b = a] = [...map.values()]
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, dist: Math.hypot(b.x - a.x, b.y - a.y) }
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
