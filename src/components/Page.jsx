import { useRef } from 'react'
import { LAYOUTS } from '../lib/layouts.js'
import Slot from './Slot.jsx'
import Sticker from './Sticker.jsx'
import FeltLabel from './FeltLabel.jsx'
import Transformable from './Transformable.jsx'
import { bgTexture } from '../lib/backgrounds.js'

// One square felt page. Used by the editor (editable), the viewer and thumbnails.
// `texture` overrides the felt photo URL for the page colour (e.g. a data URL
// when the page is drawn into an image, where outside files cannot load).
export default function Page({ page, texture, editable = false, selection, onSelect, onSlotClick, onItemChange, onCropChange }) {
  const ref = useRef(null)
  const layout = LAYOUTS[page.layout] ?? LAYOUTS.single
  const selectedItem =
    editable && selection?.kind === 'item' ? page.items.find((it) => it.id === selection.id) : null
  const touches = useRef(new Map())
  const pinch = useRef(null) // set while two fingers resize/rotate the selected item

  // Two fingers anywhere on the page scale and turn the selected sticker or label.
  // Runs in the capture phase so the second finger neither deselects nor starts a drag.
  function touchDown(e) {
    if (e.pointerType !== 'touch') return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (touches.current.size !== 2 || !selectedItem) return
    e.stopPropagation()
    e.currentTarget.setPointerCapture(e.pointerId)
    const [a, b] = [...touches.current.values()]
    pinch.current = {
      dist: Math.hypot(b.x - a.x, b.y - a.y) || 1,
      angle: Math.atan2(b.y - a.y, b.x - a.x),
      start: selectedItem,
    }
  }

  function touchMove(e) {
    if (!touches.current.has(e.pointerId)) return
    touches.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    const pz = pinch.current
    if (!pz || touches.current.size < 2) return
    e.stopPropagation()
    const [a, b] = [...touches.current.values()]
    const { start } = pz
    const k = Math.hypot(b.x - a.x, b.y - a.y) / pz.dist
    const w = Math.min(140, Math.max(4, start.w * k))
    const h = start.h * (w / start.w)
    let rot = (start.rot || 0) + ((Math.atan2(b.y - a.y, b.x - a.x) - pz.angle) * 180) / Math.PI
    rot = ((rot + 540) % 360) - 180
    if (Math.abs(rot) < 3) rot = 0
    onItemChange(start.id, {
      w,
      h,
      x: start.x + start.w / 2 - w / 2,
      y: start.y + start.h / 2 - h / 2,
      rot: Math.round(rot),
    })
  }

  function touchUp(e) {
    touches.current.delete(e.pointerId)
    if (touches.current.size < 2) pinch.current = null
  }

  const tex = texture ?? bgTexture(page.bg.color)

  return (
    <div
      ref={ref}
      className={`page felt-bg pattern-${page.bg.pattern}${tex ? ' has-tex' : ''}`}
      style={{ '--felt-bg': page.bg.color, ...(tex && { '--page-tex': `url("${tex}")` }) }}
      onPointerDown={editable ? () => onSelect(null) : undefined}
      onPointerDownCapture={editable ? touchDown : undefined}
      onPointerMoveCapture={editable ? touchMove : undefined}
      onPointerUpCapture={editable ? touchUp : undefined}
      onPointerCancelCapture={editable ? touchUp : undefined}
    >
      <div className="page__clip">
        {layout.slots.map((slot, i) => (
          <Slot
            key={`${page.layout}-${i}`}
            slot={slot}
            photo={page.photos[i]}
            crop={page.crops?.[i]}
            editable={editable}
            selected={selection?.kind === 'slot' && selection.index === i}
            onClick={() => onSlotClick(i)}
            onCropChange={onCropChange && ((crop) => onCropChange(i, crop))}
          />
        ))}
        {page.items.map((item) => (
          <Transformable
            key={item.id}
            item={item}
            pageRef={ref}
            pinchRef={pinch}
            editable={editable}
            selected={selection?.kind === 'item' && selection.id === item.id}
            onSelect={() => onSelect({ kind: 'item', id: item.id })}
            onChange={(patch) => onItemChange(item.id, patch)}
          >
            {item.type === 'label' ? <FeltLabel item={item} /> : <Sticker kind={item.kind} color={item.color} thread={item.thread} pattern={item.pattern} border={item.border} />}
          </Transformable>
        ))}
      </div>
      {selectedItem && (
        <div className="page__overlay">
          <Transformable
            part="overlay"
            item={selectedItem}
            pageRef={ref}
            pinchRef={pinch}
            editable
            selected
            onSelect={() => {}}
            onChange={(patch) => onItemChange(selectedItem.id, patch)}
          />
        </div>
      )}
    </div>
  )
}
