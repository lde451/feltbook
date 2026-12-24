import { useCallback, useEffect, useRef, useState } from 'react'
import Page from './Page.jsx'

const FLIP_MS = 800

// Book made of leaves that turn around the spine.
// spread mode: two pages side by side, each leaf holds a front and a back page.
// single mode (phones): one page at a time, each leaf holds one page.
export default function FlipBook({ pages, mode, onEnd, onPage }) {
  const leaves =
    mode === 'spread'
      ? Array.from({ length: Math.ceil(pages.length / 2) }, (_, i) => [pages[2 * i], pages[2 * i + 1]])
      : pages.map((p) => [p, null])
  const L = leaves.length
  // Never turn the last leaf if that would leave an empty page showing:
  // in single mode the last page stays, in spread mode a missing back cover stays unturned.
  const maxFlip = mode === 'single' || !leaves[L - 1]?.[1] ? L - 1 : L
  const [flipped, setFlipped] = useState(0)
  const [active, setActive] = useState(null)
  const flippedRef = useRef(0)
  const timer = useRef(null)
  const swipe = useRef(null)

  // Keep position valid when switching between spread and single mode.
  useEffect(() => {
    flippedRef.current = 0
    setFlipped(0)
  }, [mode])

  const turn = useCallback(
    (dir) => {
      const f = flippedRef.current
      const next = Math.min(maxFlip, Math.max(0, f + dir))
      if (next === f) return
      flippedRef.current = next
      setFlipped(next)
      setActive(dir > 0 ? f : next)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setActive(null), FLIP_MS)
    },
    [maxFlip],
  )

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight') turn(1)
      if (e.key === 'ArrowLeft') turn(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [turn])

  useEffect(() => () => clearTimeout(timer.current), [])

  // Tell the viewer which page is open (the left one of a spread).
  useEffect(() => {
    onPage?.(mode === 'single' || flipped === 0 ? flipped : Math.min(2 * flipped - 1, pages.length - 1))
  }, [flipped, mode, pages.length, onPage])

  // Tell the viewer once the reader has turned to the last page.
  const atEnd = flipped === maxFlip
  useEffect(() => {
    if (atEnd) onEnd?.()
  }, [atEnd, onEnd])

  function onPointerDown(e) {
    swipe.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onPointerUp(e) {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    const dy = e.clientY - s.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      turn(dx < 0 ? 1 : -1)
      return
    }
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      // Tap: right half goes forward, left half goes back.
      const rect = e.currentTarget.getBoundingClientRect()
      turn(e.clientX - rect.left > rect.width / 2 ? 1 : -1)
    }
  }

  // Centre the closed book: cover alone at the start, back cover alone at the end.
  let shift = 0
  if (mode === 'spread') {
    if (flipped === 0) shift = -25
    else if (flipped === L) shift = 25
  }

  return (
    <div className="flipbook">
      <div
        className={`flipbook__book flipbook__book--${mode}${active === null ? '' : ' is-turning'}${flipped === 0 ? '' : flipped < L ? ' is-open' : ' is-end'}`}
        style={{ transform: `translateX(${shift}%)` }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
        onDragStart={(e) => e.preventDefault()}
      >
        <div className="flipbook__shadow" />
        {leaves.map(([front, back], i) => {
          const isFlipped = i < flipped
          const z = i === active ? 3 * L : isFlipped ? L + i : L - i
          return (
            <div
              key={front.id}
              className={`leaf${isFlipped ? ' is-flipped' : ''}${i === active ? ' is-active' : ''}`}
              style={{ zIndex: z, transitionDuration: `${FLIP_MS}ms` }}
            >
              <div className="leaf__face leaf__face--front">
                <Page page={front} />
              </div>
              <div className="leaf__face leaf__face--back">
                <Page page={back ?? plainBack(front)} />
              </div>
            </div>
          )
        })}
      </div>

      <div className="flipbook__nav">
        <button type="button" onClick={() => turn(-1)} disabled={flipped === 0} aria-label="이전 쪽">
          ◀
        </button>
        <span>{pageLabel(mode, flipped, pages.length)}</span>
        <button type="button" onClick={() => turn(1)} disabled={flipped === maxFlip} aria-label="다음 쪽">
          ▶
        </button>
      </div>
    </div>
  )
}

// The back of a one-page leaf: the same felt sheet with nothing sewn on it.
function plainBack(page) {
  return { ...page, layout: 'cover', photos: [], items: [] }
}

function pageLabel(mode, flipped, n) {
  if (flipped === 0) return '표지'
  if (mode === 'single') return `${flipped} / ${n - 1}`
  const left = 2 * flipped - 1
  const right = 2 * flipped
  if (left >= n) return '끝'
  if (right >= n) return `${left}쪽`
  return `${left}–${right}쪽`
}
