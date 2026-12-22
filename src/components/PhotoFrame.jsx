import { useId, useRef } from 'react'
import { FRAMES } from '../lib/frames.js'
import { DEFAULT_CROP, photoBox, useCropGestures, useImageSize } from './Slot.jsx'

// The photo reaches this far under the frame on every side, so no gap shows at the window edge.
const BLEED = 3

// A placed photo frame (page item of type 'photo'): the frame picture with the
// user's photo showing through its window. With `adjust`, dragging, pinching or
// the mouse wheel moves and zooms the photo inside the window instead of the item.
export default function PhotoFrame({ item, editable, adjust, onCropChange }) {
  const f = FRAMES[item.frame] ?? FRAMES.polaroid
  const clipId = `pf${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const svgRef = useRef(null)
  const size = useImageSize(item.photo)
  const bx = f.hole.x - BLEED
  const by = f.hole.y - BLEED
  const bw = f.hole.w + BLEED * 2
  const bh = f.hole.h + BLEED * 2
  const c = { ...DEFAULT_CROP, ...item.crop }
  const box = size && photoBox(size, bw, bh, c)

  const latest = useRef(null)
  latest.current = { c, size, onCropChange }
  useCropGestures(svgRef, Boolean(adjust && item.photo && size && onCropChange), f.w, bw, bh, latest)

  return (
    <svg
      ref={svgRef}
      className={`photo-frame${adjust ? ' photo-frame--adjust' : ''}`}
      viewBox={`0 0 ${f.w} ${f.h}`}
      preserveAspectRatio="none"
    >
      <defs>
        <clipPath id={clipId}>
          <rect x={bx} y={by} width={bw} height={bh} />
        </clipPath>
      </defs>
      {item.photo ? (
        box ? (
          <image
            href={item.photo}
            x={bx + box.x}
            y={by + box.y}
            width={box.w}
            height={box.h}
            preserveAspectRatio="none"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <image
            href={item.photo}
            x={bx}
            y={by}
            width={bw}
            height={bh}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        )
      ) : (
        <>
          <rect x={bx} y={by} width={bw} height={bh} fill="#dfe7ee" />
          {editable && (
            <text x={f.w / 2} y={f.hole.y + f.hole.h / 2} className="photo-frame__hint" textAnchor="middle" dominantBaseline="middle">
              + 사진
            </text>
          )}
        </>
      )}
      <image href={f.src} x="0" y="0" width={f.w} height={f.h} preserveAspectRatio="none" />
    </svg>
  )
}
