import { useId, useRef } from 'react'
import { FRAMES } from '../lib/frames.js'
import { DEFAULT_CROP, photoBox, useCropGestures, useImageSize } from './Slot.jsx'

// Each photo reaches this far under the frame on every side, so no gap shows at the window edge.
const BLEED = 3

// A placed photo frame (page item of type 'photo'): the frame picture with the
// user's photos showing through its windows (item.photos[i], item.crops[i]).
// `hole` is the window picked in the editor (outlined when the frame has more
// than one). With `adjust`, dragging, pinching or the mouse wheel moves and
// zooms the photo in that window instead of moving the item.
export default function PhotoFrame({ item, editable, tapSelect, selected, hole = 0, adjust, onCropChange, onHoleSelect }) {
  const f = FRAMES[item.frame] ?? FRAMES.polaroid
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const svgRef = useRef(null)
  const boxes = f.holes.map((h) => ({ x: h.x - BLEED, y: h.y - BLEED, w: h.w + BLEED * 2, h: h.h + BLEED * 2 }))

  const active = boxes[hole] ?? boxes[0]
  const size = useImageSize(item.photos?.[hole])
  const latest = useRef(null)
  latest.current = { c: { ...DEFAULT_CROP, ...item.crops?.[hole] }, size, onCropChange }
  useCropGestures(svgRef, Boolean(adjust && item.photos?.[hole] && size && onCropChange), f.w, active.w, active.h, latest)

  return (
    <svg
      ref={svgRef}
      className={`photo-frame${adjust ? ' photo-frame--adjust' : ''}`}
      viewBox={`0 0 ${f.w} ${f.h}`}
      preserveAspectRatio="none"
    >
      {boxes.map((b, i) => (
        <FrameHole
          key={i}
          box={b}
          photo={item.photos?.[i]}
          crop={item.crops?.[i]}
          clipId={`pf${uid}h${i}`}
          mask={f.holes[i].mask}
          frameW={f.w}
          frameH={f.h}
          hint={editable}
          data-empty-hole={editable && !item.photos?.[i] ? i : undefined}
          {...(editable && onHoleSelect && { [tapSelect ? 'onClick' : 'onPointerDown']: () => onHoleSelect(i) })}
        />
      ))}
      <image href={f.src} x="0" y="0" width={f.w} height={f.h} preserveAspectRatio="none" pointerEvents="none" />
      {editable && selected && boxes.length > 1 && (
        <rect
          className="photo-frame__pick"
          x={active.x + BLEED}
          y={active.y + BLEED}
          width={active.w - BLEED * 2}
          height={active.h - BLEED * 2}
        />
      )}
    </svg>
  )
}

// A window that is not a rectangle (heart, circle) carries `mask`: a picture the
// size of the frame, white where the window is, so the photo shows only there.
function FrameHole({ box, photo, crop, clipId, mask, frameW, frameH, hint, ...on }) {
  const size = useImageSize(photo)
  const c = { ...DEFAULT_CROP, ...crop }
  const pb = size && photoBox(size, box.w, box.h, c)
  return (
    <g {...on} mask={mask ? `url(#${clipId}m)` : undefined}>
      <defs>
        <clipPath id={clipId}>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} />
        </clipPath>
        {mask && (
          <mask id={`${clipId}m`} maskUnits="userSpaceOnUse" x="0" y="0" width={frameW} height={frameH}>
            <image href={mask} x="0" y="0" width={frameW} height={frameH} preserveAspectRatio="none" />
          </mask>
        )}
      </defs>
      {photo ? (
        pb ? (
          <image
            href={photo}
            x={box.x + pb.x}
            y={box.y + pb.y}
            width={pb.w}
            height={pb.h}
            preserveAspectRatio="none"
            clipPath={`url(#${clipId})`}
          />
        ) : (
          <image
            href={photo}
            x={box.x}
            y={box.y}
            width={box.w}
            height={box.h}
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${clipId})`}
          />
        )
      ) : (
        <>
          <rect x={box.x} y={box.y} width={box.w} height={box.h} fill="#dfe7ee" />
          {hint && (
            <text
              x={box.x + box.w / 2}
              y={box.y + box.h / 2}
              className="photo-frame__hint"
              style={{ fontSize: Math.min(box.w, box.h) * 0.16 }}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              + 사진
            </text>
          )}
        </>
      )}
    </g>
  )
}
