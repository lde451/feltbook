import { useEffect, useId, useRef, useState } from 'react'
import { shapePath, insetPath } from '../lib/layouts.js'

export const DEFAULT_CROP = { x: 50, y: 50, z: 1 }
export const MAX_ZOOM = 4
const PAD = 40 // photo box inset inside the slot, in slot units

// A photo frame: white felt border with stitching, photo inside.
// Drawn in units where the page is 1000 wide so stroke sizes match across slots.
// crop = { x, y, z }: x/y are like CSS object-position (0–100, 50 = centred) and
// z is the zoom on top of "fill the frame". Missing crop means centred, no zoom.
export default function Slot({ slot, photo, crop, editable, selected, onClick, onCropChange }) {
  const clipId = `clip${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const svgRef = useRef(null)
  const size = useImageSize(photo)
  const W = slot.w * 10
  const H = slot.h * 10
  const bw = W - PAD * 2
  const bh = H - PAD * 2
  const { shape } = slot
  const c = { ...DEFAULT_CROP, ...crop }
  const box = size && photoBox(size, bw, bh, c)
  const canAdjust = Boolean(editable && selected && photo && size && onCropChange)

  const latest = useRef(null)
  latest.current = { c, size, onCropChange }
  useCropGestures(svgRef, canAdjust, W, bw, bh, latest)

  return (
    <div
      className={`slot${editable ? ' slot--editable' : ''}${selected ? ' is-selected' : ''}${canAdjust ? ' slot--adjust' : ''}`}
      style={{ left: `${slot.x}%`, top: `${slot.y}%`, width: `${slot.w}%`, height: `${slot.h}%` }}
      onClick={editable ? onClick : undefined}
    >
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <clipPath id={clipId}>
            <path d={insetPath(shape, W, H, PAD)} />
          </clipPath>
        </defs>
        <path d={shapePath(shape, W, H)} fill="#fffdf8" filter="url(#felt)" />
        <path
          d={insetPath(shape, W, H, 10)}
          fill="none"
          stroke="#b79f88"
          strokeWidth="3"
          strokeDasharray="12 8"
          strokeLinecap="round"
        />
        {photo ? (
          box ? (
            <image
              href={photo}
              x={PAD + box.x}
              y={PAD + box.y}
              width={box.w}
              height={box.h}
              preserveAspectRatio="none"
              clipPath={`url(#${clipId})`}
            />
          ) : (
            <image
              href={photo}
              x={PAD}
              y={PAD}
              width={bw}
              height={bh}
              preserveAspectRatio="xMidYMid slice"
              clipPath={`url(#${clipId})`}
            />
          )
        ) : (
          <>
            <path d={insetPath(shape, W, H, PAD)} fill="#dfe7ee" />
            {editable && (
              <text x={W / 2} y={H / 2} className="slot__hint" textAnchor="middle" dominantBaseline="middle">
                + 사진
              </text>
            )}
          </>
        )}
      </svg>
    </div>
  )
}

// Where the photo sits inside the bw×bh box: cover-fit, zoomed by z, offset by x/y.
export function photoBox(size, bw, bh, c) {
  const s = Math.max(bw / size.w, bh / size.h) * c.z
  const w = size.w * s
  const h = size.h * s
  return { w, h, x: -(w - bw) * (c.x / 100), y: -(h - bh) * (c.y / 100) }
}

// Natural size of an image URL, cached so thumbnails and the viewer don't reload it.
const sizes = new Map()

// Fills the cache ahead of a one-off render (the story image), which cannot wait for useImageSize.
export function loadImageSize(url) {
  if (sizes.has(url)) return Promise.resolve(sizes.get(url))
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      sizes.set(url, { w: img.naturalWidth, h: img.naturalHeight })
      resolve(sizes.get(url))
    }
    img.onerror = () => resolve(undefined)
    img.src = url
  })
}
export function useImageSize(url) {
  const [, rerender] = useState(0)
  useEffect(() => {
    if (!url || sizes.has(url)) return
    let alive = true
    const img = new Image()
    img.onload = () => {
      sizes.set(url, { w: img.naturalWidth, h: img.naturalHeight })
      if (alive) rerender((n) => n + 1)
    }
    img.src = url
    return () => {
      alive = false
    }
  }, [url])
  return url ? sizes.get(url) : undefined
}

// Drag to move the photo inside its frame, pinch or mouse wheel to zoom.
export function useCropGestures(svgRef, active, W, bw, bh, latest) {
  useEffect(() => {
    const el = svgRef.current
    if (!active || !el) return
    const pointers = new Map()
    let start = null

    const unitsPerPx = () => W / el.getBoundingClientRect().width
    const emit = (patch) => {
      const { c, onCropChange } = latest.current
      const n = { ...c, ...patch }
      onCropChange({
        x: round(clamp(n.x, 0, 100)),
        y: round(clamp(n.y, 0, 100)),
        z: round(clamp(n.z, 1, MAX_ZOOM)),
      })
    }
    const snapshot = () => {
      const pts = [...pointers.values()]
      const { c, size } = latest.current
      start = { c, box: photoBox(size, bw, bh, c), pts: pts.map((p) => ({ ...p })) }
      if (pts.length >= 2) start.dist = dist(pts[0], pts[1]) || 1
    }

    function down(e) {
      e.stopPropagation()
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      snapshot()
    }
    function move(e) {
      if (!pointers.has(e.pointerId)) return
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      const pts = [...pointers.values()]
      if (pts.length >= 2 && start.dist) {
        emit({ z: start.c.z * (dist(pts[0], pts[1]) / start.dist) })
        return
      }
      const u = unitsPerPx()
      const dx = (pts[0].x - start.pts[0].x) * u
      const dy = (pts[0].y - start.pts[0].y) * u
      const ox = start.box.w - bw
      const oy = start.box.h - bh
      emit({
        x: ox > 0.5 ? start.c.x - (dx / ox) * 100 : start.c.x,
        y: oy > 0.5 ? start.c.y - (dy / oy) * 100 : start.c.y,
      })
    }
    function up(e) {
      pointers.delete(e.pointerId)
      if (pointers.size) snapshot()
    }
    function wheel(e) {
      e.preventDefault()
      emit({ z: latest.current.c.z * Math.exp(-e.deltaY * 0.0015) })
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [svgRef, active, W, bw, bh, latest])
}

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))
const round = (v) => Math.round(v * 100) / 100
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
