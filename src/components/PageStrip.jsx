import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Page from './Page.jsx'

const HOLD = 350 // ms a finger rests on a page before it can be dragged; a quicker swipe scrolls the list
const SLOP = 6 // px a pointer may wander and still count as a tap
const EDGE = 44 // px from either end of the list where a dragged page scrolls it

// All pages of the book in a row: tap one to open it, drag one to change its place.
export default function PageStrip({ className, pages, pageIdx, onOpen, onMove, onAdd }) {
  const strip = useRef(null)
  const press = useRef(null) // the pointer that is down: { id, from, x0, x, scroll0, step, timer, on, moved }
  const dragged = useRef(false) // the click that ends a drag must not open the page
  const [drag, setDrag] = useState(null) // { from, to, dx }

  // Keep the open page in sight when it is changed from outside the list.
  useLayoutEffect(() => {
    const box = strip.current
    const thumb = box.children[pageIdx]
    const left = thumb.offsetLeft - box.offsetLeft
    if (left < box.scrollLeft) box.scrollLeft = left - EDGE
    else if (left + thumb.offsetWidth > box.scrollLeft + box.clientWidth) box.scrollLeft = left + thumb.offsetWidth + EDGE - box.clientWidth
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
      const { left, right } = box.getBoundingClientRect()
      const { x } = press.current
      const by = x < left + EDGE ? -6 : x > right - EDGE ? 6 : 0
      const before = box.scrollLeft
      if (by) box.scrollLeft += by
      if (box.scrollLeft !== before) follow()
      frame = requestAnimationFrame(scroll)
    })
    return () => cancelAnimationFrame(frame)
  }, [dragging])

  useEffect(() => () => clearTimeout(press.current?.timer), [])

  function follow() {
    const p = press.current
    const dx = p.x - p.x0 + strip.current.scrollLeft - p.scroll0
    const to = Math.min(pages.length - 1, Math.max(0, p.from + Math.round(dx / p.step)))
    setDrag({ from: p.from, to, dx })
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
      scroll0: box.scrollLeft,
      step: box.children[1].offsetLeft - box.children[0].offsetLeft,
      timer: e.pointerType === 'mouse' ? undefined : setTimeout(pickUp, HOLD),
    }
  }

  function move(e) {
    const p = press.current
    if (p?.id !== e.pointerId) return
    p.x = e.clientX
    if (Math.abs(p.x - p.x0) > SLOP) p.moved = true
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
    const { from, to, dx } = drag
    if (i === from) return `translateX(${dx}px)`
    if (i > from && i <= to) return `translateX(${-press.current.step}px)`
    if (i < from && i >= to) return `translateX(${press.current.step}px)`
    return undefined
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
