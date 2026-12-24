import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Page from './Page.jsx'

const HOLD = 350 // ms a finger rests on a page before it can be dragged; a quicker swipe scrolls the list
const SLOP = 6 // px a pointer may wander and still count as a tap
const EDGE = 44 // px from an edge of the list where a dragged page scrolls it

// All pages of the book, in a row or a grid (className decides): tap one to open it, drag one to change its place.
export default function PageStrip({ className, pages, pageIdx, onOpen, onMove, onAdd }) {
  const strip = useRef(null)
  const press = useRef(null) // the pointer that is down: { id, from, x0, y0, x, y, left0, top0, spots, timer, on, moved }
  const dragged = useRef(false) // the click that ends a drag must not open the page
  const [drag, setDrag] = useState(null) // { from, to, dx, dy }

  // Keep the open page in sight when it is changed from outside the list.
  useLayoutEffect(() => {
    const box = strip.current
    const thumb = box.children[pageIdx]
    const left = thumb.offsetLeft - box.offsetLeft
    const top = thumb.offsetTop - box.offsetTop
    if (left < box.scrollLeft) box.scrollLeft = left - EDGE
    else if (left + thumb.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = left + thumb.offsetWidth + EDGE - box.clientWidth
    if (top < box.scrollTop) box.scrollTop = top - EDGE
    else if (top + thumb.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = top + thumb.offsetHeight + EDGE - box.clientHeight
  }, [pageIdx])

  // Once a page is picked up, the finger moves it instead of scrolling the list.
  // (React's touchmove listener is passive, so it cannot stop the scrolling.)
  useEffect(() => {
    const box = strip.current
    const hold = (e) => press.current?.on && e.preventDefault()
    box.addEventListener('touchmove', hold, { passive: false })
    return () => box.removeEventListener('touchmove', hold)
  }, [])

  // While a page is held near an end of the list, the list keeps scrolling under it.
  const dragging = drag !== null
  useEffect(() => {
    if (!dragging) return
    let frame = requestAnimationFrame(function scroll() {
      const box = strip.current
      const { left, right, top, bottom } = box.getBoundingClientRect()
      const { x, y } = press.current
      const by = (at, start, end) => (at < start + EDGE ? -6 : at > end - EDGE ? 6 : 0)
      const before = [box.scrollLeft, box.scrollTop]
      box.scrollLeft += by(x, left, right)
      box.scrollTop += by(y, top, bottom)
      if (box.scrollLeft !== before[0] || box.scrollTop !== before[1]) follow()
      frame = requestAnimationFrame(scroll)
    })
    return () => cancelAnimationFrame(frame)
  }, [dragging])

  useEffect(() => () => clearTimeout(press.current?.timer), [])

  // Moves the picked-up page with the pointer, within the list, and finds the place nearest to it.
  function follow() {
    const { from, x, y, x0, y0, left0, top0, spots } = press.current
    const home = spots[from]
    const within = (d, axis) => {
      const all = spots.map((s) => s[axis])
      return Math.min(Math.max(...all), Math.max(Math.min(...all), home[axis] + d)) - home[axis]
    }
    const dx = within(x - x0 + strip.current.scrollLeft - left0, 'x')
    const dy = within(y - y0 + strip.current.scrollTop - top0, 'y')
    const far = spots.map((s) => Math.hypot(home.x + dx - s.x, home.y + dy - s.y))
    setDrag({ from, to: far.indexOf(Math.min(...far)), dx, dy })
  }

  function pickUp() {
    press.current.on = true
    follow()
  }

  function down(e, from) {
    dragged.current = false
    if (press.current || e.button !== 0 || pages.length < 2) return
    const box = strip.current
    e.currentTarget.setPointerCapture(e.pointerId)
    press.current = {
      id: e.pointerId,
      from,
      x0: e.clientX,
      x: e.clientX,
      y0: e.clientY,
      y: e.clientY,
      left0: box.scrollLeft,
      top0: box.scrollTop,
      spots: pages.map((_, i) => ({ x: box.children[i].offsetLeft, y: box.children[i].offsetTop })),
      timer: e.pointerType === 'mouse' ? undefined : setTimeout(pickUp, HOLD),
    }
  }

  function move(e) {
    const p = press.current
    if (p?.id !== e.pointerId) return
    p.x = e.clientX
    p.y = e.clientY
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > SLOP) p.moved = true
    if (p.on) follow()
    else if (p.moved) {
      if (e.pointerType === 'mouse') pickUp()
      else cancel(e)
    }
  }

  function cancel(e) {
    if (press.current?.id !== e.pointerId) return
    clearTimeout(press.current.timer)
    press.current = null
    setDrag(null)
  }

  function up(e) {
    const p = press.current
    if (p?.id !== e.pointerId) return
    if (p.on && p.moved) {
      dragged.current = true
      if (drag.to !== p.from) onMove(p.from, drag.to)
    }
    cancel(e)
  }

  // The dragged page follows the pointer; the pages it passes step aside.
  function offset(i) {
    if (!drag) return undefined
    const { from, to, dx, dy } = drag
    if (i === from) return `translate(${dx}px, ${dy}px)`
    const next = i > from && i <= to ? i - 1 : i < from && i >= to ? i + 1 : i
    if (next === i) return undefined
    const { spots } = press.current
    return `translate(${spots[next].x - spots[i].x}px, ${spots[next].y - spots[i].y}px)`
  }

  return (
    <div ref={strip} className={`${className}${drag ? ' is-sorting' : ''}`}>
      {pages.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className={`page-thumb${i === pageIdx ? ' is-active' : ''}${i === drag?.from ? ' is-dragged' : ''}`}
          style={{ transform: offset(i) }}
          onPointerDown={(e) => down(e, i)}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={cancel}
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => !dragged.current && onOpen(i)}
        >
          <Page page={p} />
          <span>{i === 0 ? '표지' : i}</span>
        </button>
      ))}
      <button type="button" className="page-thumb page-thumb--add" onClick={onAdd}>
        + 페이지
      </button>
    </div>
  )
}
